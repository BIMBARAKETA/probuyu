const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputDir = path.join(__dirname, '..', 'src', 'assets', 'map', 'new_map');
const outputDir = path.join(__dirname, '..', 'src', 'assets', 'map', 'tiles_webp');

// Создаем выходную директорию
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

console.log('🔄 Converting PNG tiles to WebP...');
console.log(`   Input:  ${inputDir}`);
console.log(`   Output: ${outputDir}`);

// Получаем все PNG файлы
const pngFiles = fs.readdirSync(inputDir).filter(file => file.endsWith('.png'));

let convertedCount = 0;
let totalSavedBytes = 0;

Promise.all(pngFiles.map(async (file) => {
    const inputPath = path.join(inputDir, file);
    const outputFile = file.replace('.png', '.webp');
    const outputPath = path.join(outputDir, outputFile);
    
    const inputStats = fs.statSync(inputPath);
    const inputSize = inputStats.size;
    
    try {
        // Конвертируем PNG → WebP с оптимизацией
        await sharp(inputPath)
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
        
        console.log(`✅ ${file}`);
        console.log(`   ${(inputSize / 1024).toFixed(0)} KB → ${(outputSize / 1024).toFixed(0)} KB (saved ${savedPercent}%)`);
    } catch (error) {
        console.error(`❌ Error converting ${file}:`, error.message);
    }
})).then(() => {
    console.log('\n✨ Conversion complete!');
    console.log(`   Converted: ${convertedCount} files`);
    console.log(`   Total saved: ${(totalSavedBytes / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Average reduction: ${((totalSavedBytes / (convertedCount * 600 * 1024)) * 100).toFixed(1)}%`);
});

