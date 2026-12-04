import { Copy } from './copy';

function syntax(code: string) {
  return code.split(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\/\/[^\n]*|\b(?:import|from|export|const|let|async|await|function|return|if|try|finally|new|typeof|true|false|undefined)\b)/g)
    .map((part, index) => index % 2 === 0 ? part : (
      <span key={index} className={part.startsWith('//') ? 'comment' : /^['"]/.test(part) ? 'literal' : 'keyword'}>{part}</span>
    ));
}

export function Code({ code, name }: { code: string; name: string }) {
  return (
    <figure className="code-block">
      <figcaption><span>{name}</span><Copy text={code} /></figcaption>
      <pre tabIndex={0}><code>{syntax(code.trim())}</code></pre>
    </figure>
  );
}
