import { askGemini } from './gemini.service.js';
import { getProjectById } from './project.service.js';
import { buildGenerationPrompt } from '../constants/prompts.js';
import { parseGenerationResponse, splitHtmlCode } from '../utils/code.utils.js';

export const generateCode = async (projectId, userId, userPrompt) => {
  const project = await getProjectById(projectId, userId);

  // Smart Prompt Enhancement
  let enhancementDetails = '';

  if (userPrompt.toLowerCase().includes('gym')) {
    enhancementDetails = `
Requirements:
- Hero section
- Membership plans
- Trainer profiles
- Services section
- Testimonials
- Contact form
- Responsive design
- Modern fitness-themed UI
`;
  } else if (userPrompt.toLowerCase().includes('portfolio')) {
    enhancementDetails = `
Requirements:
- Hero section
- About Me section
- Skills section
- Projects showcase
- Contact form
- Responsive design
`;
  } else if (userPrompt.toLowerCase().includes('restaurant')) {
    enhancementDetails = `
Requirements:
- Hero banner
- Menu section
- Featured dishes
- Reservation form
- Contact details
- Responsive design
`;
  } else {
    enhancementDetails = `
Requirements:
- Modern UI
- Responsive design
- Professional layout
- Interactive elements
`;
  }
  
  const enhancedPrompt = `
Create a modern and fully responsive website.

${enhancementDetails}

IMPORTANT RULES:

1. Generate ONE complete HTML file only.
2. Put ALL CSS inside a <style> tag.
3. Put ALL JavaScript inside a <script> tag.
4. Do NOT create style.css.
5. Do NOT create script.js.
6. Do NOT reference local files.
7. The page must work by simply opening the HTML file.
8. Use modern responsive design.
9. Use clean HTML5, CSS3 and vanilla JavaScript.
10. Return complete working code.

User Request:
${userPrompt}
`;

  const finalPrompt = buildGenerationPrompt(
    project.messages,
    project.generatedCode,
    enhancedPrompt
  );

  const aiResponse = await askGemini(finalPrompt);

  const { code } = parseGenerationResponse(aiResponse);

  // Structured Output Split
  const { html, css, js } = splitHtmlCode(code);

  // Validation Layer
  const isValid =
    html?.includes("<html") ||
    html?.includes("<div") ||
    html?.length > 20;


  project.messages.push({
    role: 'user',
    content: userPrompt,
    timestamp: new Date(),
  });
const displayPrompt = `
Create a modern and fully responsive website.

${enhancementDetails}

User Request:
${userPrompt}
`;

  project.messages.push({
    role: 'assistant',
    content: `Prompt Enhanced Successfully

Original Prompt:
${userPrompt}

Enhanced Prompt:
${displayPrompt}`,
    timestamp: new Date(),
  });

  if (project.generatedCode && code) {
    project.versions.push({
      code: project.generatedCode,
      prompt: userPrompt,
      createdAt: new Date(),
    });
  }

  if (code) {
    project.generatedCode = code;
  }

  if (project.title === 'Untitled Project' && project.messages.length <= 2) {
    project.title = userPrompt.length > 50
      ? userPrompt.substring(0, 50) + '...'
      : userPrompt;
  }

  project.updatedAt = new Date();
  await project.save();

  return {
    message: {
      role: 'assistant',
      content: `Prompt Enhanced Successfully

Original Prompt:
${userPrompt}

Enhanced Prompt:
${displayPrompt}`,
      timestamp: new Date(),
    },

    generatedCode: {
      full: project.generatedCode,
      html,
      css,
      js,
    },

    validation: isValid
      ? 'Valid structured code'
      : 'Code structure may have issues',

    versionIndex: project.versions.length,
  };
};