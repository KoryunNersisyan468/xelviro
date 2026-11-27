'use client';

import React, { useMemo } from 'react';

export type HighlightLanguage = 'json' | 'html' | 'xml' | 'css' | 'js' | 'yaml' | 'sql' | 'plain';

interface Token {
  text: string;
  kind: 'plain' | 'key' | 'string' | 'number' | 'boolean' | 'keyword' | 'tag' | 'comment' | 'punct';
}

function tokenizeCode(code: string, lang: HighlightLanguage): Token[] {
  if (!code) return [];
  if (lang === 'plain') return [{ text: code, kind: 'plain' }];

  const tokens: Token[] = [];

  if (lang === 'json') {
    const regex = /("(?:\\u[0-9a-fA-F]{4}|\\[^u]|[^\\"])*"(?:\s*:)?)|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])|(\s+)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
      }
      if (match[1]) {
        const isKey = /:$/.test(match[1]);
        if (isKey) {
          const colonIdx = match[1].lastIndexOf(':');
          tokens.push({ text: match[1].slice(0, colonIdx), kind: 'key' });
          tokens.push({ text: match[1].slice(colonIdx), kind: 'punct' });
        } else {
          tokens.push({ text: match[1], kind: 'string' });
        }
      } else if (match[2]) {
        tokens.push({ text: match[2], kind: 'boolean' });
      } else if (match[3]) {
        tokens.push({ text: match[3], kind: 'number' });
      } else if (match[4]) {
        tokens.push({ text: match[4], kind: 'punct' });
      } else {
        tokens.push({ text: match[0], kind: 'plain' });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
    return tokens;
  }

  if (lang === 'html' || lang === 'xml') {
    const regex = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z0-9:_-]+|\/>|>)|([a-zA-Z0-9:_-]+=)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
      }
      if (match[1]) tokens.push({ text: match[1], kind: 'comment' });
      else if (match[2]) tokens.push({ text: match[2], kind: 'tag' });
      else if (match[3]) tokens.push({ text: match[3], kind: 'key' });
      else if (match[4]) tokens.push({ text: match[4], kind: 'string' });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
    return tokens;
  }

  if (lang === 'css') {
    const regex = /(\/\*[\s\S]*?\*\/)|(@[a-zA-Z-]+|#[0-9a-fA-F]{3,8}\b)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([a-zA-Z-]+(?=\s*:))|(-?\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|deg|s|ms)?)|([{}();:])/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
      }
      if (match[1]) tokens.push({ text: match[1], kind: 'comment' });
      else if (match[2]) tokens.push({ text: match[2], kind: 'keyword' });
      else if (match[3]) tokens.push({ text: match[3], kind: 'string' });
      else if (match[4]) tokens.push({ text: match[4], kind: 'key' });
      else if (match[5]) tokens.push({ text: match[5], kind: 'number' });
      else if (match[6]) tokens.push({ text: match[6], kind: 'punct' });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
    return tokens;
  }

  if (lang === 'yaml') {
    const regex = /(#[^\n]*)|(^|\n)(\s*-?\s*[a-zA-Z0-9_.-]+(?=:))|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(true|false|null|yes|no)\b|(-?\d+(?:\.\d+)?)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
      }
      if (match[1]) tokens.push({ text: match[1], kind: 'comment' });
      else if (match[3]) {
        if (match[2]) tokens.push({ text: match[2], kind: 'plain' });
        tokens.push({ text: match[3], kind: 'key' });
      } else if (match[4]) tokens.push({ text: match[4], kind: 'string' });
      else if (match[5]) tokens.push({ text: match[5], kind: 'boolean' });
      else if (match[6]) tokens.push({ text: match[6], kind: 'number' });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
    return tokens;
  }

  if (lang === 'sql') {
    const regex = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\]|\\.)*')|\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|ON|AS|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|AND|OR|NOT|IN|IS|NULL|DISTINCT|COUNT|SUM|AVG|CASE|WHEN|THEN|ELSE|END|ASC|DESC)\b|(-?\d+(?:\.\d+)?)/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
      }
      if (match[1]) tokens.push({ text: match[1], kind: 'comment' });
      else if (match[2]) tokens.push({ text: match[2], kind: 'string' });
      else if (match[3]) tokens.push({ text: match[3], kind: 'keyword' });
      else if (match[4]) tokens.push({ text: match[4], kind: 'number' });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
    return tokens;
  }

  // js default
  const regex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|switch|case|break|import|export|from|default|async|await|try|catch|throw|new|class|type|interface)\b|\b(true|false|null|undefined)\b|(-?\d+(?:\.\d+)?)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: code.slice(lastIndex, match.index), kind: 'plain' });
    }
    if (match[1]) tokens.push({ text: match[1], kind: 'comment' });
    else if (match[2]) tokens.push({ text: match[2], kind: 'string' });
    else if (match[3]) tokens.push({ text: match[3], kind: 'keyword' });
    else if (match[4]) tokens.push({ text: match[4], kind: 'boolean' });
    else if (match[5]) tokens.push({ text: match[5], kind: 'number' });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex), kind: 'plain' });
  return tokens;
}

const TOKEN_COLOR_CLASS: Record<Token['kind'], string> = {
  plain: 'text-[var(--code-text)]',
  key: 'text-[var(--code-key)] font-medium',
  string: 'text-[var(--code-string)]',
  number: 'text-[var(--code-number)]',
  boolean: 'text-[var(--code-boolean)] font-medium',
  keyword: 'text-[var(--code-keyword)] font-semibold',
  tag: 'text-[var(--code-tag)] font-medium',
  comment: 'text-[var(--code-comment)] italic',
  punct: 'text-[var(--code-punct)]',
};

interface CodeHighlightSurfaceProps {
  code: string;
  language?: HighlightLanguage;
  className?: string;
  ariaLabel?: string;
}

/**
 * Fully theme-aware syntax-highlighted code viewer.
 * In light mode, renders on crisp bright canvas (--code-bg: #F8FAFC) with high-contrast dark syntax colors.
 * In dark mode, renders on deep midnight slate (--code-bg: #081B30) with vibrant bright syntax colors.
 */
export function CodeHighlightSurface({
  code,
  language = 'json',
  className = '',
  ariaLabel,
}: CodeHighlightSurfaceProps) {
  const tokens = useMemo(() => tokenizeCode(code, language), [code, language]);

  return (
    <pre
      dir="ltr"
      aria-label={ariaLabel}
      className={`overflow-auto rounded-lg border border-[var(--code-border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--code-text)] ltr-isolate text-left ${className}`}
    >
      <code>
        {tokens.map((tok, i) => (
          <span key={i} className={TOKEN_COLOR_CLASS[tok.kind]}>
            {tok.text}
          </span>
        ))}
      </code>
    </pre>
  );
}
