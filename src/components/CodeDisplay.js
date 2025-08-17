import React from 'react';
import './CodeDisplay.css';

const CodeDisplay = ({ reference, typed }) => {
  return (
    <pre className="code-display">
      {reference.split('').map((char, i) => {
        let className = '';
        if (i < typed.length) {
          className = typed[i] === char ? 'correct' : 'incorrect';
        }
        return (
          <span key={i} className={className}>
            {char}
          </span>
        );
      })}
    </pre>
  );
};

export default CodeDisplay;

