"""
Text Cleaner Utility — Strips residual markdown syntax from LLM output.
Safety net for any remaining markdown symbols that the LLM might still produce.
"""

import re


def strip_markdown(text: str) -> str:
    """
    Remove markdown formatting symbols from text while preserving content structure.
    
    Strips: ##, **, ***, ```, ---, >, []() links, and markdown table pipes.
    Preserves: plain dashes for bullet points, numbered lists, and content.
    
    Args:
        text: Raw text potentially containing markdown symbols
        
    Returns:
        Clean plain text with markdown symbols removed
    """
    if not text or not isinstance(text, str):
        return text or ""

    # Remove code fences (``` blocks)
    text = re.sub(r'```[\s\S]*?```', lambda m: m.group(0).replace('```', '').strip(), text)
    text = re.sub(r'```\w*\n?', '', text)

    # Remove heading markers (##, ###, ####, etc.) but keep the heading text
    text = re.sub(r'^#{1,6}\s+', '', text, flags=re.MULTILINE)

    # Remove bold/italic markers (**, ***, __, ___)
    text = re.sub(r'\*{2,3}(.*?)\*{2,3}', r'\1', text)
    text = re.sub(r'_{2,3}(.*?)_{2,3}', r'\1', text)

    # Remove single asterisk italic (*text*) but not bullet points
    text = re.sub(r'(?<!\s)\*([^\s*][^*]*?)\*(?!\s)', r'\1', text)

    # Remove markdown links [text](url) → keep text
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)

    # Remove markdown images ![alt](url)
    text = re.sub(r'!\[([^\]]*)\]\([^)]+\)', r'\1', text)

    # Remove blockquote markers (> ) at line start
    text = re.sub(r'^>\s?', '', text, flags=re.MULTILINE)

    # Remove horizontal rules (--- or *** or ___ on their own line)
    text = re.sub(r'^[-*_]{3,}\s*$', '', text, flags=re.MULTILINE)

    # Clean up markdown table pipes (|) — convert to spaced text
    # Only transform lines that look like markdown tables (start and end with |)
    lines = text.split('\n')
    cleaned_lines = []
    for line in lines:
        stripped = line.strip()
        # Skip separator rows like |---|---|---|
        if re.match(r'^\|[-:\s|]+\|$', stripped):
            continue
        # Convert table rows like | col1 | col2 | to: col1    col2
        if stripped.startswith('|') and stripped.endswith('|'):
            cells = [c.strip() for c in stripped.strip('|').split('|')]
            line = '    '.join(cells)
        cleaned_lines.append(line)
    text = '\n'.join(cleaned_lines)

    # Remove extra blank lines (more than 2 consecutive)
    text = re.sub(r'\n{3,}', '\n\n', text)

    return text.strip()
