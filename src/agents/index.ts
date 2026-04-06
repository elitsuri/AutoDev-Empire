import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = 'gemini-3.1-pro-preview';

export type AgentCallback = (event: string, data: any) => void;

export async function runAutoDevEmpire(idea: string, onProgress: AgentCallback) {
  onProgress('log', { agent: 'System', message: `Starting AutoDev Empire for idea: "${idea}"` });

  // 1. Idea Analyzer Agent
  onProgress('step', { agent: 'Idea Analyzer', status: 'running' });
  const analysis = await runIdeaAnalyzer(idea);
  onProgress('log', { agent: 'Idea Analyzer', message: 'Market analysis complete.', data: analysis });
  onProgress('step', { agent: 'Idea Analyzer', status: 'complete' });

  // 2. Product Generator Agent
  onProgress('step', { agent: 'Product Generator', status: 'running' });
  const product = await runProductGenerator(idea, analysis);
  onProgress('log', { agent: 'Product Generator', message: 'Product concept and UX flow generated.', data: product });
  onProgress('step', { agent: 'Product Generator', status: 'complete' });

  // 3. Code Generator Agent
  onProgress('step', { agent: 'Code Generator', status: 'running' });
  const code = await runCodeGenerator(product);
  onProgress('log', { agent: 'Code Generator', message: 'Full stack code generated.', data: { filesCount: code.files.length } });
  onProgress('step', { agent: 'Code Generator', status: 'complete' });

  // 4. Deployment Agent
  onProgress('step', { agent: 'Deployment', status: 'running' });
  const deployment = await runDeploymentAgent(product, code);
  onProgress('log', { agent: 'Deployment', message: 'Deployment configuration generated.', data: deployment });
  onProgress('step', { agent: 'Deployment', status: 'complete' });

  // 5. Monetization Agent
  onProgress('step', { agent: 'Monetization', status: 'running' });
  const monetization = await runMonetizationAgent(product);
  onProgress('log', { agent: 'Monetization', message: 'Monetization strategy and code generated.', data: monetization });
  onProgress('step', { agent: 'Monetization', status: 'complete' });

  // 6. Growth Agent
  onProgress('step', { agent: 'Growth', status: 'running' });
  const growth = await runGrowthAgent(product);
  onProgress('log', { agent: 'Growth', message: 'Growth and SEO strategy generated.', data: growth });
  onProgress('step', { agent: 'Growth', status: 'complete' });

  // Final Result
  onProgress('result', {
    idea,
    analysis,
    product,
    code,
    deployment,
    monetization,
    growth
  });
}

async function runIdeaAnalyzer(idea: string) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Analyze this SaaS idea: "${idea}". Provide market analysis, competition, and profit potential.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          marketSize: { type: Type.STRING },
          targetAudience: { type: Type.STRING },
          competitors: { type: Type.ARRAY, items: { type: Type.STRING } },
          profitPotential: { type: Type.STRING },
          recommendedBusinessModel: { type: Type.STRING }
        },
        required: ['marketSize', 'targetAudience', 'competitors', 'profitPotential', 'recommendedBusinessModel']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

async function runProductGenerator(idea: string, analysis: any) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Based on this idea: "${idea}" and analysis: ${JSON.stringify(analysis)}, generate a full product concept, features, and UX flow.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          tagline: { type: Type.STRING },
          coreFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
          uxFlow: { type: Type.ARRAY, items: { type: Type.STRING } },
          databaseEntities: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['productName', 'tagline', 'coreFeatures', 'uxFlow', 'databaseEntities']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

async function runCodeGenerator(product: any) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate the core file structure and critical code files for a Next.js + NestJS + PostgreSQL application for this product: ${JSON.stringify(product)}. Provide at least 5 critical files.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          files: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                path: { type: Type.STRING },
                content: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ['path', 'content', 'description']
            }
          }
        },
        required: ['files']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

async function runDeploymentAgent(product: any, code: any) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate Dockerfile and docker-compose.yml for this product: ${product.productName}.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dockerfileFrontend: { type: Type.STRING },
          dockerfileBackend: { type: Type.STRING },
          dockerCompose: { type: Type.STRING },
          cloudProvider: { type: Type.STRING },
          deploymentSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['dockerfileFrontend', 'dockerfileBackend', 'dockerCompose', 'cloudProvider', 'deploymentSteps']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

async function runMonetizationAgent(product: any) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate a monetization strategy (Stripe, Ads, Affiliates) for ${product.productName}.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pricingTiers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                price: { type: Type.STRING },
                features: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['name', 'price', 'features']
            }
          },
          paymentGateway: { type: Type.STRING },
          adStrategy: { type: Type.STRING }
        },
        required: ['pricingTiers', 'paymentGateway', 'adStrategy']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

async function runGrowthAgent(product: any) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate a growth hacking and SEO strategy for ${product.productName}.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          contentStrategy: { type: Type.ARRAY, items: { type: Type.STRING } },
          conversionOptimization: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['seoKeywords', 'contentStrategy', 'conversionOptimization']
      }
    }
  });
  return JSON.parse(response.text || '{}');
}
