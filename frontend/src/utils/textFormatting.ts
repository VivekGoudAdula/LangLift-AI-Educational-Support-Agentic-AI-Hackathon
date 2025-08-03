/**
 * Formats text by removing markdown syntax and ensuring proper spacing
 * for Telugu and other Indic languages
 */
export const formatText = (text: string): string => {
    if (!text) return '';
  
    // Remove markdown bold syntax
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '$1');
    
    // Remove any remaining markdown characters
    formatted = formatted.replace(/[*_#-]/g, '');
    
    // Clean up multiple newlines
    formatted = formatted.replace(/\n{3,}/g, '\n\n');
    
    // Ensure proper spacing after periods and other punctuation
    formatted = formatted.replace(/([.?!])([^\s])/g, '$1 $2');
    
    // Clean up any double spaces
    formatted = formatted.replace(/ +/g, ' ');
    
    // Trim whitespace
    return formatted.trim();
};

/**
 * Formats and splits text into paragraphs
 */
export const formatContent = (content: string): string[] => {
    if (!content) return [''];
    
    // First format the text
    const formatted = formatText(content);
    
    // Split into paragraphs
    return formatted.split('\n\n').filter(p => p.trim() !== '');
};
