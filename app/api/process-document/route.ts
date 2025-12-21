import { NextRequest, NextResponse } from 'next/server';
import { readFile, unlink } from 'fs/promises';
import { join } from 'path';
import sharp from 'sharp';

// POST /api/process-document - Prepare uploaded image for AI analysis
export async function POST(request: NextRequest) {
  try {
    const { fileName, fileType } = await request.json();

    if (!fileName) {
      return NextResponse.json(
        { error: 'File name is required' },
        { status: 400 }
      );
    }

    const filePath = join(process.cwd(), 'uploads', fileName);
    let imageBase64 = '';
    let processedFileType = fileType;

    if (fileType.startsWith('image/')) {
      // Read image file
      const imageBuffer = await readFile(filePath);

      try {
        // Optimize and normalize image for better downstream AI analysis
        const optimizedBuffer = await sharp(imageBuffer)
          .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
          .sharpen()
          .normalize()
          .png()
          .toBuffer();

        imageBase64 = `data:image/png;base64,${optimizedBuffer.toString('base64')}`;
        processedFileType = 'image/png';
      } catch (error) {
        console.warn('Image optimization failed, using original file:', error);
        imageBase64 = `data:${fileType};base64,${imageBuffer.toString('base64')}`;
      }
    } else {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload an image.' },
        { status: 400 }
      );
    }

    // Clean up the uploaded file
    try {
      await unlink(filePath);
    } catch (error) {
      console.warn('Failed to delete uploaded file:', error);
    }

    if (!imageBase64) {
      return NextResponse.json(
        { error: 'Failed to prepare image for analysis. Please try again.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      imageBase64,
      fileName,
      fileType: processedFileType
    });

  } catch (error) {
    console.error('Error processing document:', error);
    return NextResponse.json(
      { error: 'Failed to process document' },
      { status: 500 }
    );
  }
}
