const mergeHtmlParts = (html, css, js) => {
  let document = String(html || '<main></main>');

  if (/<style[^>]*>[\s\S]*?<\/style>/i.test(document)) {
    document = document.replace(/<style[^>]*>[\s\S]*?<\/style>/i, `<style>\n${css || ''}\n</style>`);
  } else if (/<\/head>/i.test(document)) {
    document = document.replace(/<\/head>/i, `<style>\n${css || ''}\n</style>\n</head>`);
  } else {
    document = `<style>\n${css || ''}\n</style>\n${document}`;
  }

  if (/<script[^>]*>[\s\S]*?<\/script>/i.test(document)) {
    document = document.replace(/<script(?![^>]*\bsrc\s*=)[^>]*>[\s\S]*?<\/script>/i, `<script>\n${js || ''}\n</script>`);
  } else if (/<\/body>/i.test(document)) {
    document = document.replace(/<\/body>/i, `<script>\n${js || ''}\n</script>\n</body>`);
  } else {
    document += `\n<script>\n${js || ''}\n</script>`;
  }

  return document;
};

export const parseGenerationResponse = (responseText) => {
  if (responseText && typeof responseText === 'object') {
    if (responseText.full || responseText.html || responseText.css || responseText.js) {
      return {
        description: responseText.description || '',
        code: responseText.full || mergeHtmlParts(responseText.html, responseText.css, responseText.js),
      };
    }
    responseText = JSON.stringify(responseText);
  }

  const response = String(responseText || '').trim();
  if (!response) return { description: '', code: '' };

  const fencedMatch = response.match(/```(?:html|xml)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    const code = fencedMatch[1].trim();
    const description = response.slice(0, response.indexOf(fencedMatch[0])).trim();
    return { description, code };
  }

  try {
    const json = JSON.parse(response);
    if (json.full || json.html || json.css || json.js) {
      return {
        description: json.description || '',
        code: json.full || mergeHtmlParts(json.html, json.css, json.js),
      };
    }
  } catch (error) {
    // Continue parsing plain text responses.
  }

  // Gemini may follow the prompt and return the document without markdown fences.
  const documentStart = response.search(/<!doctype\s+html|<html[\s>]/i);
  if (documentStart !== -1) {
    return {
      description: response.slice(0, documentStart).trim(),
      code: response.slice(documentStart).trim(),
    };
  }

  return { description: '', code: response };
};

export const splitHtmlCode = (fullCode) => {
  if (!fullCode) return { html: '', css: '', js: '' };

  // Extract CSS from style tags
  let css = '';
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch;
  while ((styleMatch = styleRegex.exec(fullCode)) !== null) {
    if (styleMatch[1]) {
      css += styleMatch[1].trim() + '\n';
    }
  }
  css = css.trim();

  // Extract JS from script tags
  let js = '';
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch;
  while ((scriptMatch = scriptRegex.exec(fullCode)) !== null) {
    // Exclude script tags that load external libraries (having src attribute)
    const scriptTagOpen = scriptMatch[0];
    if (!/src\s*=/i.test(scriptTagOpen)) {
      if (scriptMatch[1]) {
        js += scriptMatch[1].trim() + '\n';
      }
    }
  }
  js = js.trim();

  // Keep markup separate from CSS and JavaScript returned to the editor tabs.
  let html = fullCode
    .replace(styleRegex, '')
    .replace(scriptRegex, (match) => {
      if (/src\s*=/i.test(match)) {
        return match; // Keep external script as is
      }
      return '';
    });

  return { html, css, js };
};