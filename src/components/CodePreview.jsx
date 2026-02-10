import { useMemo, useState } from 'react';
import { useEncoding } from '../EncodingContext';
import { generateFullEncoding } from '../generators';
import { validateEncoding } from '../validators/syntaxValidator';

export default function CodePreview() {
  const config = useEncoding();
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => generateFullEncoding(config), [config]);
  const { errors, warnings } = useMemo(() => validateEncoding(code), [code]);

  function copyToClipboard() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function downloadFile() {
    const name = config.algorithmName
      ? config.algorithmName.toLowerCase().replace(/\s+/g, '_') + '.clp'
      : 'encoding.clp';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Validation messages */}
      {errors.length > 0 && (
        <div className="space-y-2">
          {errors.map((err, i) => (
            <div key={i} className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <div className="text-sm font-medium text-red-400">{err.message}</div>
              {err.fix && (
                <div className="text-xs text-red-300/70 mt-1">Fix: {err.fix}</div>
              )}
              {err.line && (
                <div className="text-xs text-slate-500 mt-1">Line {err.line}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((warn, i) => (
            <div key={i} className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <div className="text-sm font-medium text-amber-400">{warn.message}</div>
              {warn.line && (
                <div className="text-xs text-slate-500 mt-1">Line {warn.line}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Code block */}
      <div className="relative">
        <div className="absolute top-2 right-2 flex gap-2 z-10">
          <button
            onClick={copyToClipboard}
            className="px-3 py-1.5 rounded-md text-xs bg-slate-700 text-slate-300 hover:bg-slate-600 transition-all"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={downloadFile}
            className="px-3 py-1.5 rounded-md text-xs bg-slate-700 text-slate-300 hover:bg-slate-600 transition-all"
          >
            Download .clp
          </button>
        </div>

        <pre className="p-4 pt-12 bg-slate-900 border border-slate-700 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed">
          <code>{highlightCode(code)}</code>
        </pre>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-xs text-slate-500">
        <span>{code.split('\n').length} lines</span>
        <span>{errors.length} errors</span>
        <span>{warnings.length} warnings</span>
      </div>
    </div>
  );
}

function highlightCode(code) {
  // Simple syntax highlighting via spans
  return code.split('\n').map((line, i) => {
    let highlighted = line;

    // Comments
    if (line.includes('(*') || line.includes('*)')) {
      return (
        <span key={i}>
          <span className="text-slate-500">{line}</span>
          {'\n'}
        </span>
      );
    }

    // Keywords
    highlighted = highlighted
      .replace(/\b(Inv|SchTF|SchFT|SchTT)\b/g, '<kw>$1</kw>')
      .replace(/\b(and|or|not)\b/g, '<op>$1</op>')
      .replace(/:bool/g, '<ty>:bool</ty>');

    // Parse highlighted parts
    const parts = [];
    let lastIdx = 0;
    const tagPattern = /<(kw|op|ty)>(.*?)<\/\1>/g;
    let m;
    while ((m = tagPattern.exec(highlighted)) !== null) {
      if (m.index > lastIdx) {
        parts.push(<span key={`${i}-${lastIdx}`} className="text-slate-200">{highlighted.substring(lastIdx, m.index)}</span>);
      }
      const cls = m[1] === 'kw' ? 'text-blue-400' : m[1] === 'op' ? 'text-amber-400' : 'text-emerald-400';
      parts.push(<span key={`${i}-${m.index}`} className={cls}>{m[2]}</span>);
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < highlighted.length) {
      parts.push(<span key={`${i}-end`} className="text-slate-200">{highlighted.substring(lastIdx)}</span>);
    }

    return (
      <span key={i}>
        {parts}
        {'\n'}
      </span>
    );
  });
}
