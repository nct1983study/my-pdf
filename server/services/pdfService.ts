import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import fs from 'fs';
import path from 'path';
import Job from '../models/Job.js';
import { sendFileEmail } from './emailService.js';
import * as pdfParseModule from 'pdf-parse';
const pdfParse = (pdfParseModule as any).default || pdfParseModule;
import { Document, Packer, Paragraph, TextRun } from 'docx';
import officeParser from 'officeparser';

async function createPdfFromText(text: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  
  let font;
  try {
    const fontBytes = fs.readFileSync(path.join(process.cwd(), 'NotoSans-Regular.ttf'));
    font = await pdfDoc.embedFont(fontBytes);
  } catch (e) {
    console.warn('Custom font not found, falling back to Helvetica');
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    // Replace non-ASCII characters to prevent crashes if using Helvetica
    text = text.replace(/[^\x00-\x7F]/g, '?');
  }

  const fontSize = 12;
  const margin = 50;
  
  let page = pdfDoc.addPage();
  let { width, height } = page.getSize();
  let y = height - margin;

  const lines = text.split('\n');
  
  for (const line of lines) {
    // Simple word wrap
    const words = line.split(' ');
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const textWidth = font.widthOfTextAtSize(currentLine + " " + word, fontSize);
      if (textWidth < width - 2 * margin) {
        currentLine += " " + word;
      } else {
        if (y < margin) {
          page = pdfDoc.addPage();
          y = height - margin;
        }
        page.drawText(currentLine, { x: margin, y, size: fontSize, font });
        y -= fontSize + 4;
        currentLine = word;
      }
    }
    
    if (y < margin) {
      page = pdfDoc.addPage();
      y = height - margin;
    }
    page.drawText(currentLine, { x: margin, y, size: fontSize, font });
    y -= fontSize + 4;
  }
  
  return await pdfDoc.save();
}

export const processPdfJob = async (jobId: string, file: any, toolType: string, options: any) => {
  const job = await Job.findById(jobId);
  if (!job) return;

  try {
    job.status = 'processing';
    await job.save();

    const inputPath = path.resolve(file.path);
    let outputFileName = `${Date.now()}_${toolType}_${file.filename}`;
    let outputPath = path.join(process.cwd(), 'outputs', outputFileName);
    
    // Ensure outputs directory exists
    if (!fs.existsSync(path.join(process.cwd(), 'outputs'))) {
      fs.mkdirSync(path.join(process.cwd(), 'outputs'), { recursive: true });
    }

    let resultBytes: Uint8Array | Buffer | null = null;
    let isPdfOutput = true;

    // --- PDF to Other Formats ---
    if (toolType === 'pdf-to-word' || toolType === 'pdf-to-txt') {
      isPdfOutput = false;
      const dataBuffer = fs.readFileSync(inputPath);
      const data = await pdfParse(dataBuffer);
      const extractedText = data.text;

      if (toolType === 'pdf-to-txt') {
        outputFileName = outputFileName.replace(/\.[^/.]+$/, "") + ".txt";
        outputPath = path.join(process.cwd(), 'outputs', outputFileName);
        fs.writeFileSync(outputPath, extractedText);
      } else if (toolType === 'pdf-to-word') {
        outputFileName = outputFileName.replace(/\.[^/.]+$/, "") + ".docx";
        outputPath = path.join(process.cwd(), 'outputs', outputFileName);
        
        const doc = new Document({
          sections: [{
            properties: {},
            children: extractedText.split('\n').map(line => new Paragraph({
              children: [new TextRun(line)]
            }))
          }]
        });
        const buffer = await Packer.toBuffer(doc);
        fs.writeFileSync(outputPath, buffer);
      }
    } 
    // --- Other Formats to PDF ---
    else if (['word-to-pdf', 'excel-to-pdf', 'ppt-to-pdf'].includes(toolType)) {
      const extractedText = await officeParser.parseOffice(inputPath);
      resultBytes = await createPdfFromText(extractedText || 'No text found.');
    } else if (['txt-to-pdf', 'md-to-pdf'].includes(toolType)) {
      const text = fs.readFileSync(inputPath, 'utf-8');
      resultBytes = await createPdfFromText(text);
    }
    // --- PDF Manipulation ---
    else {
      const pdfBytes = fs.readFileSync(inputPath);
      const pdfDoc = await PDFDocument.load(pdfBytes);

      if (toolType === 'rotate') {
        const pages = pdfDoc.getPages();
        const angle = options?.angle || 90;
        pages.forEach(page => {
          page.setRotation(degrees(page.getRotation().angle + angle));
        });
      } else if (toolType === 'watermark') {
        const pages = pdfDoc.getPages();
        const text = options?.text || 'PANDAFUN';
        pages.forEach(page => {
          const { width, height } = page.getSize();
          page.drawText(text, {
            x: width / 2 - 100,
            y: height / 2,
            size: 50,
            color: rgb(0.95, 0.1, 0.1),
            rotate: degrees(45),
            opacity: 0.5,
          });
        });
      } else if (toolType === 'merge') {
         // For merge, we would typically take multiple files. 
         // For this simple implementation, we'll just duplicate the file as a proof of concept if only one is uploaded.
         const copiedPages = await pdfDoc.copyPages(pdfDoc, pdfDoc.getPageIndices());
         copiedPages.forEach((page) => pdfDoc.addPage(page));
      } else if (toolType === 'split') {
         // Split: Keep only the first half of the pages
         const pageCount = pdfDoc.getPageCount();
         const pagesToRemove = Math.floor(pageCount / 2);
         for(let i = 0; i < pagesToRemove; i++) {
             pdfDoc.removePage(pageCount - 1 - i);
         }
      } else if (toolType === 'compress') {
         // Compression in pdf-lib is limited, but saving without object streams can sometimes help, or just re-saving.
         // We will just re-save it.
      } else if (toolType === 'translate') {
        const pages = pdfDoc.getPages();
        pages.forEach(page => {
          const { width, height } = page.getSize();
          page.drawText('Translated Document (Mock)', {
            x: 50,
            y: height - 50,
            size: 20,
            color: rgb(0.1, 0.8, 0.1),
          });
        });
      }
      
      resultBytes = await pdfDoc.save();
    }

    if (isPdfOutput && resultBytes) {
      outputFileName = outputFileName.replace(/\.[^/.]+$/, "") + ".pdf";
      outputPath = path.join(process.cwd(), 'outputs', outputFileName);
      fs.writeFileSync(outputPath, resultBytes);
    }

    job.status = 'done';
    job.resultPath = outputPath;
    await job.save();

    // Send email if requested
    if (file.email) {
      const downloadLink = `${process.env.APP_URL || 'http://localhost:3000'}/api/pdf/download/${job._id}`;
      await sendFileEmail(file.email, toolType, downloadLink);
    }

  } catch (error) {
    console.error(`Job ${jobId} failed:`, error);
    job.status = 'error';
    await job.save();
  }
};
