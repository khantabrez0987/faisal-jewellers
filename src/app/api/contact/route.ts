import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { name, email, subject, message } = data;

    // Validate input
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Here you would typically:
    // 1. Send an email using a service like SendGrid, Mailgun, or AWS SES
    // 2. Store the message in a database
    // 3. Send a confirmation email to the user

    // For now, we'll just log it and return success
    console.log('Contact form submission:', { name, email, subject, message });

    // Simulate storing in database
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] New contact: ${name} (${email}) - ${subject}`);

    return NextResponse.json(
      { success: true, message: 'Thank you for your message. We will get back to you soon.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to process your request' },
      { status: 500 }
    );
  }
}
