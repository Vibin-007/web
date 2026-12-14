import { NextResponse } from 'next/server';
import { createClient } from 'next-sanity';

const writeClient = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
  token: process.env.SANITY_API_TOKEN, 
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    if (!body.author || !body.rating || !body.text) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Prepare the new review document
    const reviewDoc: any = {
      _type: 'review',
      author: body.author,
      rating: Number(body.rating),
      title: body.title || 'Review',
      text: body.text,
      approved: false, // Stays hidden until you approve it in Sanity!
    };

    // 🔥 THE UPGRADE: If this review comes from a product page, link it directly to that product!
    if (body.productId) {
      reviewDoc.product = {
        _type: 'reference',
        _ref: body.productId
      };
    }

    const result = await writeClient.create(reviewDoc);
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}