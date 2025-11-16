import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { data, columns } = await req.json();
    const PROJECT_API_KEY = Deno.env.get('PROJECT_API_KEY') || Deno.env.get('LOVABLE_API_KEY');

    if (!PROJECT_API_KEY) {
      throw new Error('PROJECT_API_KEY is not configured');
    }

    // Analyze the data structure
    const sampleData = data.slice(0, 5);
    const prompt = `Analyze this data and provide insights:
    
Columns: ${columns.join(', ')}
Sample data (first 5 rows): ${JSON.stringify(sampleData, null, 2)}

Based on this data, determine:
1. What type of data is this (e.g., social media calendar, sales data, project timeline, financial data)?
2. What are the key metrics/KPIs to highlight?
3. What chart types would be most appropriate? Suggest 3-5 chart configurations with:
   - Chart type (bar, line, pie, area)
   - Title
   - X-axis field
   - Y-axis field(s)
   - Any grouping/aggregation needed
4. Any patterns or insights from the data

Respond in JSON format with structure:
{
  "dataType": "string",
  "insights": "string",
  "recommendedCharts": [
    {
      "type": "bar|line|pie|area",
      "title": "string",
      "xAxis": "string",
      "yAxis": "string",
      "description": "string"
    }
  ],
  "kpis": [
    {
      "label": "string",
      "value": "string|number",
      "description": "string"
    }
  ]
}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PROJECT_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { 
            role: 'system', 
            content: 'You are a data analysis expert. Provide structured JSON responses for dashboard generation.' 
          },
          { role: 'user', content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limits exceeded, please try again later.' }), 
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required, please add funds to your AI workspace.' }), 
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0].message.content;
    
    // Extract JSON from response
    let analysis;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = JSON.parse(content);
      }
    } catch (e) {
      console.error('Failed to parse AI response:', content);
      throw new Error('Failed to parse AI analysis');
    }

    return new Response(
      JSON.stringify(analysis),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-data function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
