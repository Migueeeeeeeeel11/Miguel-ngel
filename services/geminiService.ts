import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from '../types';

export const getAnalysisInterpretation = async (
  results: Omit<AnalysisResult, 'geminiAnalysis'>
): Promise<string> => {
  try {
    // FIX: Directly use process.env.API_KEY for Gemini API initialization as per SDK guidelines.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const { regression, descriptiveStats } = results;
    
    const statsSummary = regression.independentVars.map(v => 
      `- ${v}: Mean = ${descriptiveStats[v]?.mean.toFixed(2)}, Std Dev = ${descriptiveStats[v]?.stdDev.toFixed(2)}`
    ).join('\n');
    
    const prompt = `
      You are a data analyst expert specializing in sales forecasting. Your audience is a business manager who may not be a statistics expert. 
      Provide a clear, concise, and actionable interpretation of the following sales prediction model results in about 3-4 paragraphs.
      Explain what each metric means in simple terms and what conclusions can be drawn about the business.
      Do not include any code or markdown formatting like backticks or hash symbols. Just provide a clean, professional text summary.

      **Model Results:**
      - **Dependent Variable (Target):** ${regression.dependentVar}
      - **Regression Equation:** ${regression.equation}
      - **R-squared (R²):** ${regression.rSquared.toFixed(3)}

      **Descriptive Statistics for Key Variables:**
      - ${regression.dependentVar} (Dependent): Mean = ${descriptiveStats[regression.dependentVar]?.mean.toFixed(2)}, Std Dev = ${descriptiveStats[regression.dependentVar]?.stdDev.toFixed(2)}
      ${statsSummary}

      **Your Analysis:**
      Start by explaining the R-squared value in plain English. Then, interpret the regression equation, highlighting which variables have the biggest impact and whether their effect is positive or negative. 
      Conclude with actionable business insights or suggestions based on the model. For example, if advertising spend has a high positive coefficient, suggest that increasing the ad budget could be a good strategy.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;

  } catch (error) {
    console.error("Gemini API call failed:", error);
    return "AI analysis could not be generated at this time. Please check your API key and network connection. The model results are still available for manual review.";
  }
};
