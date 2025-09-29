// Предкомпилированные Path2D объекты для максимальной производительности

// Hex path from hex-green.svg
const HEX_PATH_STRING = "M40.076,1.40635 L10.1693,6.71555 L2.12401,26.7077 L22.1833,40.1804 L52.09,34.8712 L60.1354,14.879 Z";

// Grass path from grass SVG files
const GRASS_FILL_PATH = "M3.94692,18.8652 L2.2417,11.3876 C4.20997,13.3922 8.39526,17.1 9.58148,19.0428 L9.77146,19.0488 C10.4746,12.4195 12.1214,0.469802 13.9131,1.03393 C14.4098,6.71925 16.4708,17.791 18.7417,19.3316 L9.77146,19.0488 C9.76134,19.1442 9.75142,19.2385 9.7417,19.3316 C9.69692,19.2404 9.64327,19.144 9.58148,19.0428 L3.94692,18.8652 Z";

const GRASS_STROKE_PATH = "M3.7417,16.5159 L2,10.0159 C4.1151,11.8492 8.57624,15.9159 9.5,17.5159 C10.2002,11.8086 12.0647,0.518482 13.9212,1.01591 C14.4284,5.95793 16.0228,16.1767 18.3423,17.5159";

// PERFORMANCE: Предкомпилированные Path2D объекты
export class CompiledPaths {
  private static instance: CompiledPaths;
  
  // Hex paths
  public readonly hexPath: Path2D;
  
  // Grass paths
  public readonly grassFillPath: Path2D;
  public readonly grassStrokePath: Path2D;
  
  // HP Bar paths (rounded rectangles)
  public readonly hpBarBgPath: Path2D;
  public readonly hpBarFillPath: Path2D;
  
  private constructor() {
    // Compile hex path
    this.hexPath = new Path2D(HEX_PATH_STRING);
    
    // Compile grass paths
    this.grassFillPath = new Path2D(GRASS_FILL_PATH);
    this.grassStrokePath = new Path2D(GRASS_STROKE_PATH);
    
    // Compile HP bar paths (rounded rectangles)
    this.hpBarBgPath = this.createRoundedRectPath(44, 6, 3);
    this.hpBarFillPath = this.createRoundedRectPath(42, 6, 3); // Slightly smaller for fill
  }
  
  public static getInstance(): CompiledPaths {
    if (!CompiledPaths.instance) {
      CompiledPaths.instance = new CompiledPaths();
    }
    return CompiledPaths.instance;
  }
  
  // Helper to create rounded rectangle path
  private createRoundedRectPath(width: number, height: number, radius: number): Path2D {
    const path = new Path2D();
    path.moveTo(radius, 0);
    path.lineTo(width - radius, 0);
    path.quadraticCurveTo(width, 0, width, radius);
    path.lineTo(width, height - radius);
    path.quadraticCurveTo(width, height, width - radius, height);
    path.lineTo(radius, height);
    path.quadraticCurveTo(0, height, 0, height - radius);
    path.lineTo(0, radius);
    path.quadraticCurveTo(0, 0, radius, 0);
    path.closePath();
    return path;
  }
  
  // Create scaled and positioned hex path
  public createScaledHexPath(x: number, y: number, width: number, height: number): Path2D {
    const path = new Path2D();
    
    // SVG viewBox dimensions
    const svgWidth = 62;
    const svgHeight = 42;
    const scaleX = width / svgWidth;
    const scaleY = height / svgHeight;
    const centerX = svgWidth / 2;
    const centerY = svgHeight / 2;
    
    // Apply transform: translate to position, scale, center
    path.addPath(this.hexPath, {
      a: scaleX, b: 0, c: 0, d: scaleY,
      e: x - centerX * scaleX, f: y - centerY * scaleY
    });
    
    return path;
  }
  
  // Create scaled and positioned grass paths
  public createScaledGrassPath(x: number, y: number, size: number, type: 'fill' | 'stroke'): Path2D {
    const path = new Path2D();
    const sourcePath = type === 'fill' ? this.grassFillPath : this.grassStrokePath;
    
    // SVG viewBox dimensions for grass
    const svgWidth = 19;
    const svgHeight = 21;
    const scale = size / Math.max(svgWidth, svgHeight);
    const centerX = svgWidth / 2;
    const centerY = svgHeight / 2;
    
    // Apply transform
    path.addPath(sourcePath, {
      a: scale, b: 0, c: 0, d: scale,
      e: x - centerX * scale, f: y - centerY * scale
    });
    
    return path;
  }
  
  // Create positioned HP bar path
  public createPositionedHPBarPath(x: number, y: number, type: 'bg' | 'fill'): Path2D {
    const path = new Path2D();
    const sourcePath = type === 'bg' ? this.hpBarBgPath : this.hpBarFillPath;
    
    // Apply transform: translate to position
    path.addPath(sourcePath, {
      a: 1, b: 0, c: 0, d: 1,
      e: x, f: y
    });
    
    return path;
  }
}
