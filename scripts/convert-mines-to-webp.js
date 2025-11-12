const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

async function convertMineToWebP(inputPath, outputDir, mineName) {
  console.log(`Converting ${mineName}...`);
  
  try {
    // SVG to WebP conversion
    // Sharp может напрямую конвертировать SVG в WebP
    await sharp(inputPath)
      .resize(512, 512, { 
        fit: 'contain', 
        background: { r: 0, g: 0, b: 0, alpha: 0 } 
      })
      .webp({ 
        quality: 90, 
        effort: 6,
        lossless: false
      })
      .toFile(path.join(outputDir, `${mineName}.webp`));
    
    // Get file sizes for comparison
    const inputStats = await fs.stat(inputPath);
    const outputStats = await fs.stat(path.join(outputDir, `${mineName}.webp`));
    
    const inputSizeKB = (inputStats.size / 1024).toFixed(2);
    const outputSizeKB = (outputStats.size / 1024).toFixed(2);
    const savings = (((inputStats.size - outputStats.size) / inputStats.size) * 100).toFixed(1);
    
    console.log(`✓ ${mineName}: ${inputSizeKB} KB → ${outputSizeKB} KB (${savings}% savings)`);
  } catch (error) {
    console.error(`✗ Error converting ${mineName}:`, error.message);
  }
}

async function convertAllMines() {
  const inputDir = 'src/assets/map/old_map/mines';
  const outputDir = 'src/assets/map/mines_webp';
  
  // Create output directory
  try {
    await fs.mkdir(outputDir, { recursive: true });
  } catch (err) {
    // Directory already exists
  }
  
  console.log('🔄 Converting mine SVGs to WebP...\n');
  
  const mines = [
    { file: 'default_mine.svg', name: 'default_mine' },
    { file: 'improved_mine.svg', name: 'improved_mine' },
    { file: 'epic_mine.svg', name: 'epic_mine' }
  ];
  
  for (const mine of mines) {
    await convertMineToWebP(
      path.join(inputDir, mine.file),
      outputDir,
      mine.name
    );
  }
  
  console.log('\n✅ Conversion complete!');
  console.log(`📁 WebP files saved to: ${outputDir}/`);
}

convertAllMines().catch(console.error);

