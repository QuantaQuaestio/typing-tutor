import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';

const CodeInput = ({ value, onChange }) => {
  return (
    <div style={{ border: '1px solid #ccc', borderRadius: 4 }}>
      <CodeMirror
        value={value}
        height="150px"
        extensions={[javascript()]}
        onChange={(val) => onChange(val)}
        basicSetup={{
          lineNumbers: false,
          tabSize: 2,
          highlightActiveLine: true,
        }}
      />
    </div>
  );
};

export default CodeInput;

