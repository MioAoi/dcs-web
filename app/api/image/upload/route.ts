import { writeFile } from 'fs/promises';
import path from 'path';
import { createHash } from 'crypto';
import sharp from 'sharp';
import { withStaff } from '@/lib/auth';
import { messages } from '@/lib/messages';
import { prisma } from '@/lib/prisma'; 

export const POST = withStaff(async (req: Request, { staff }: { staff: any }) => {
    const data = await req.formData();
    const file = data.get('image');
    const name = data.get('name');
    const crop = data.get('crop');
    if (!crop || typeof crop !== 'string')
        return Response.json({ error: messages.e400 }, { status: 400 });
    if (!name || typeof name !== 'string' || !name.trim())
        return Response.json({ error: messages.e400 }, { status: 400 });
    if (!file || !(file instanceof File))
        return Response.json({ error: messages.e400_file }, { status: 400 });
    if (file.size > 8388608)
        return Response.json({ error: messages.e413_image }, { status: 413 });

    // If crop is "yes", take max square centered and resize to 512px
    let buffer: Buffer;
    if (crop === 'yes') {
        const image = sharp(await file.arrayBuffer());
        const { width, height } = await image.metadata();
        if (!width || !height)
            return Response.json({ error: messages.e400_image }, { status: 400 });
        buffer = await image.extract({
            left: height > width ? 0 : Math.floor((width - height) / 2),
            top: width > height ? 0 : Math.floor((height - width) / 2),
            width: Math.min(width, height),
            height: Math.min(width, height),
        }).resize(512, 512).webp().toBuffer();
    } else {
        buffer = await sharp(await file.arrayBuffer()).webp().toBuffer();
    }
    const hash = createHash('md5').update(buffer).digest('hex');
    const realFilename = `uploads/${hash}.webp`;
    await writeFile(path.join(process.env.IMG_INTERN_PATH || './public', realFilename), buffer);
    let isOverwrite = false;
    await prisma.$transaction(async (tx) => {
        const picture = await tx.picture.findUnique({
            where: { name }
        });
        if (picture) {
            isOverwrite = true;
            await tx.picture.update({
                where: { name },
                data: { filename: realFilename, uploadedBy: staff.id }
            });
        } else {
            await tx.picture.create({
                data: { name, filename: realFilename, uploadedBy: staff.id }
            });
        }
    });
    return Response.json({ filename: realFilename }, { status: isOverwrite ? 200 : 201 });
});
