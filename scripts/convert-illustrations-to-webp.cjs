const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputDir = path.join(__dirname, '..', 'src', 'assets', 'map', 'illustrations');
const outputDir = path.join(__dirname, '..', 'src', 'assets', 'map', 'illustrations_webp');

let convertedCount = 0;
let totalSavedBytes = 0;
let errors = [];

/**
 * Рекурсивная функция для обхода директорий и конвертации PNG → WebP
 */
async function convertDirectory(sourceDir, destDir) {
    // Создаем выходную директорию если её нет
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }

    // Читаем содержимое директории
    const items = fs.readdirSync(sourceDir, { withFileTypes: true });

    for (const item of items) {
        const sourcePath = path.join(sourceDir, item.name);
        const destPath = path.join(destDir, item.name);

        if (item.isDirectory()) {
            // Рекурсивно обрабатываем поддиректорию
            // console.log(`📁 Processing directory: ${path.relative(inputDir, sourcePath)}`);
            await convertDirectory(sourcePath, destPath);
        } else if (item.isFile() && item.name.toLowerCase().endsWith('.png')) {
            // Конвертируем PNG файл
            const outputFile = item.name.replace(/\.png$/i, '.webp');
            const outputPath = path.join(destDir, outputFile);

            try {
                const inputStats = fs.statSync(sourcePath);
                const inputSize = inputStats.size;

                // Конвертируем PNG → WebP с оптимизацией
                await sharp(sourcePath)
                    .webp({
                        quality: 85,        // Хорошее качество с сжатием
                        effort: 6,          // Баланс между размером и скоростью
                        nearLossless: true  // Почти без потерь
                    })
                    .toFile(outputPath);

                const outputStats = fs.statSync(outputPath);
                const outputSize = outputStats.size;
                const savedBytes = inputSize - outputSize;
                const savedPercent = ((savedBytes / inputSize) * 100).toFixed(1);

                totalSavedBytes += savedBytes;
                convertedCount++;

                const relativePath = path.relative(inputDir, sourcePath);
                // console.log(`✅ ${relativePath}`);
                // console.log(`   ${(inputSize / 1024).toFixed(0)} KB → ${(outputSize / 1024).toFixed(0)} KB (saved ${savedPercent}%)`);
            } catch (error) {
                const relativePath = path.relative(inputDir, sourcePath);
                console.error(`❌ Error converting ${relativePath}:`, error.message);
                errors.push({ file: relativePath, error: error.message });
            }
        }
    }
}

// Запускаем конвертацию
// console.log('🔄 Converting PNG illustrations to WebP...');
// console.log(`   Input:  ${inputDir}`);
// console.log(`   Output: ${outputDir}`);
// console.log('');

convertDirectory(inputDir, outputDir)
    .then(() => {
        console.log('\n✨ Conversion complete!');
        console.log(`   Converted: ${convertedCount} files`);
        console.log(`   Total saved: ${(totalSavedBytes / 1024 / 1024).toFixed(2)} MB`);
        
        if (convertedCount > 0) {
            const avgSavedPercent = (totalSavedBytes / (convertedCount * 1024 * 1024)) * 100;
            console.log(`   Average file size reduction: ${avgSavedPercent > 0 ? avgSavedPercent.toFixed(1) : 'N/A'}%`);
        }

        if (errors.length > 0) {
            console.log(`\n⚠️  Errors: ${errors.length}`);
            errors.forEach(({ file, error }) => {
                console.log(`   - ${file}: ${error}`);
            });
        }
    })
    .catch((error) => {
        console.error('💥 Fatal error:', error);
        process.exit(1);
    });

