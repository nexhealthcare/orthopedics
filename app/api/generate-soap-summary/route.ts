import { createClient } from '@/lib/supabase-server'

export async function POST(req: Request) {
  try {
    const { transcription, surgeryId } = await req.json()

    console.log('[v0] Received request - surgeryId:', surgeryId, 'transcription length:', transcription?.length)

    if (!transcription) {
      return Response.json(
        { error: 'Transcription is required' },
        { status: 400 }
      )
    }

    if (!surgeryId) {
      return Response.json(
        { error: 'Surgery ID is required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.error('[v0] OpenAI API key is missing!')
      return Response.json(
        { error: 'OpenAI API key is not configured' },
        { status: 500 }
      )
    }

    const prompt = `You are a medical documentation assistant. Based on the following post-operative recording transcription, generate a SOAP note (Subjective, Objective, Assessment, Plan) format summary.

Instructions:
- Be concise and professional
- Use medical terminology appropriately
- Format the output clearly with SOAP sections
- Extract only relevant clinical information from the transcription
- If information for a section is not available, note it briefly

Transcription:
${transcription}

Generate a SOAP note summary:`

    console.log('[v0] Calling OpenAI API...')

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a medical documentation assistant specializing in SOAP notes.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.3,
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('[v0] OpenAI API error:', errorData)
      return Response.json(
        { error: 'Failed to generate summary from OpenAI' },
        { status: 500 }
      )
    }

    const data = await response.json()
    const summary = data.choices?.[0]?.message?.content

    if (!summary) {
      console.error('[v0] No summary in OpenAI response')
      return Response.json(
        { error: 'No summary generated' },
        { status: 500 }
      )
    }

    console.log('[v0] SOAP summary generated, saving to database...')

    // Save summary to database
    const supabase = await createClient()
    const { error: updateError } = await supabase
      .from('surgeries')
      .update({ soap_summary: summary })
      .eq('id', surgeryId)

    if (updateError) {
      console.error('[v0] Error saving SOAP summary to database:', updateError)
      // Still return the summary even if save fails
      return Response.json({ 
        summary,
        warning: 'Summary generated but not saved to database'
      })
    }

    console.log('[v0] SOAP summary saved successfully')

    return Response.json({ summary })
  } catch (error: any) {
    console.error('[v0] Error generating SOAP summary:', error)
    console.error('[v0] Error details:', error.message)
    
    return Response.json(
      { error: error.message || 'Failed to generate summary' },
      { status: 500 }
    )
  }
}
