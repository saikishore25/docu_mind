import type { Response } from 'express';
import { z } from 'zod';
import type { AuthRequest } from '../middleware/auth';
import { ask } from '../services/chat.service';

const questionSchema = z.object({
    question: z.string().trim().min(2).max(2_000),
});

export async function chat(request: AuthRequest, response: Response) {
    const parsed = questionSchema.safeParse(request.body);

    // console.log("Parsed: ", parsed)
    if (!parsed.success) {
        return response.status(400).json({
            error: 'Enter a question between 2 and 2,000 characters.',
        });
    }

    try {
        const result = await ask(request.userId!, parsed.data.question);
        return response.json(result);
    }
    catch (error: unknown) {
        console.error(error);
        return response.status(502).json({
            error: 'Unable to generate an answer right now. Please try again.',
        });
    }
}
