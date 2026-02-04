import React, { useState, useEffect, useRef } from 'react';

const CodeEditor = ({ 
    filename = 'untitled.js', 
    content = '', 
    language = 'javascript', 
    onContentChange,
    onSave,
    breakpoints = [],
    onToggleBreakpoint,
    readOnly = false 
}) => {
    const editorRef = useRef(null);
    const [localContent, setLocalContent] = useState(content);
    const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
    const [selectedText, setSelectedText] = useState('');
    const [findText, setFindText] = useState('');
    const [replaceText, setReplaceText] = useState('');
    const [showFindDialog, setShowFindDialog] = useState(false);
    const [lineNumbers, setLineNumbers] = useState([]);
    const [syntaxHighlighted, setSyntaxHighlighted] = useState('');

    // Initialize line numbers
    useEffect(() => {
        const lines = localContent.split('\n');
        setLineNumbers(Array.from({ length: lines.length }, (_, i) => i + 1));
    }, [localContent]);

    // Syntax highlighting for JavaScript
    useEffect(() => {
        if (language === 'javascript') {
            setSyntaxHighlighted(highlightJavaScript(localContent));
        } else {
            setSyntaxHighlighted(localContent);
        }
    }, [localContent, language]);

    const highlightJavaScript = (code) => {
        // Simple syntax highlighting for Windows 97 style
        let highlighted = code
            // Keywords
            .replace(/\b(function|const|let|var|if|else|for|while|return|class|import|export|from|async|await|try|catch|throw|new|this|super)\b/g, 
                '<span class="syntax-keyword">$1</span>')
            // Strings
            .replace(/(['"`])(?:(?!\1)[^\\\n]|\\.)*?\1/g, 
                '<span class="syntax-string">$&</span>')
            // Numbers
            .replace(/\b\d+(\.\d+)?\b/g, 
                '<span class="syntax-number">$&</span>')
            // Comments
            .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, 
                '<span class="syntax-comment">$1</span>')
            // Classes/Types
            .replace(/\b[A-Z]\w*\b/g, 
                '<span class="syntax-type">$&</span>');
            
        return highlighted;
    };

    const handleTextChange = (e) => {
        const newContent = e.target.value;
        setLocalContent(newContent);
        if (onContentChange) {
            onContentChange(newContent);
        }
        
        // Update cursor position
        const textarea = e.target;
        const lines = newContent.substring(0, textarea.selectionStart).split('\n');
        setCursorPosition({
            line: lines.length,
            column: lines[lines.length - 1].length + 1
        });
        
        // Check for text selection
        if (textarea.selectionStart !== textarea.selectionEnd) {
            setSelectedText(newContent.substring(textarea.selectionStart, textarea.selectionEnd));
        } else {
            setSelectedText('');
        }
    };

    const handleKeyDown = (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 's':
                    e.preventDefault();
                    if (onSave) onSave(filename);
                    break;
                case 'f':
                    e.preventDefault();
                    setShowFindDialog(true);
                    break;
                case 'g':
                    e.preventDefault();
                    // Go to line dialog would go here
                    break;
            }
        }
        
        // Tab key handling
        if (e.key === 'Tab') {
            e.preventDefault();
            const textarea = e.target;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newContent = localContent.substring(0, start) + '    ' + localContent.substring(end);
            setLocalContent(newContent);
            if (onContentChange) {
                onContentChange(newContent);
            }
            
            // Set cursor position after the inserted tabs
            setTimeout(() => {
                textarea.selectionStart = textarea.selectionEnd = start + 4;
            }, 0);
        }
    };

    const handleLineNumberClick = (lineNumber) => {
        if (onToggleBreakpoint && !readOnly) {
            onToggleBreakpoint(filename, lineNumber);
        }
    };

    const findAndReplace = () => {
        if (!findText) return;
        
        const regex = new RegExp(findText, 'g');
        const newContent = localContent.replace(regex, replaceText);
        
        if (newContent !== localContent) {
            setLocalContent(newContent);
            if (onContentChange) {
                onContentChange(newContent);
            }
        }
    };

    const lines = localContent.split('\n');

    return (
        <div className="code-editor" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Lucida Console, monospace',
            fontSize: '9pt',
        }}>
            {/* Editor Toolbar */}
            <div className="editor-toolbar" style={{
                padding: '4px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                gap: '8px',
                alignItems: 'center'
            }}>
                <button 
                    onClick={() => setShowFindDialog(true)}
                    style={buttonStyle}
                    title="Find (Ctrl+F)"
                >
                    Find
                </button>
                <button 
                    onClick={() => onSave && onSave(filename)}
                    style={buttonStyle}
                    title="Save (Ctrl+S)"
                >
                    Save
                </button>
                <div style={{ marginLeft: 'auto', fontSize: '8pt' }}>
                    {filename} | {language} | {cursorPosition.line}:{cursorPosition.column}
                </div>
            </div>

            {/* Main Editor Area */}
            <div className="editor-main" style={{
                display: 'flex',
                flex: 1,
                backgroundColor: '#ffffff',
                border: '2px inset #c0c0c0'
            }}>
                {/* Line Numbers */}
                <div className="line-numbers" style={{
                    backgroundColor: '#c0c0c0',
                    padding: '4px 2px',
                    minWidth: '30px',
                    textAlign: 'right',
                    borderRight: '1px solid #808080',
                    fontSize: '9pt',
                    userSelect: 'none'
                }}>
                    {lineNumbers.map(lineNum => (
                        <div 
                            key={lineNum}
                            className="line-number"
                            style={{
                                cursor: readOnly ? 'default' : 'pointer',
                                position: 'relative',
                                paddingRight: '4px',
                                backgroundColor: breakpoints.includes(lineNum) ? '#ffcccc' : 'transparent'
                            }}
                            onClick={() => handleLineNumberClick(lineNum)}
                            title={breakpoints.includes(lineNum) ? 'Click to remove breakpoint' : 'Click to add breakpoint'}
                        >
                            {lineNum}
                        </div>
                    ))}
                </div>

                {/* Code Area */}
                <div className="code-area" style={{
                    flex: 1,
                    position: 'relative',
                    overflow: 'auto'
                }}>
                    <textarea
                        ref={editorRef}
                        value={localContent}
                        onChange={handleTextChange}
                        onKeyDown={handleKeyDown}
                        readOnly={readOnly}
                        style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            resize: 'none',
                            fontFamily: 'Lucida Console, monospace',
                            fontSize: '9pt',
                            lineHeight: '1.2',
                            padding: '4px',
                            backgroundColor: '#ffffff',
                            color: '#000000',
                            tabSize: 4,
                            whiteSpace: 'pre'
                        }}
                        spellCheck={false}
                    />
                </div>
            </div>

            {/* Status Bar */}
            <div className="editor-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '8pt',
                alignItems: 'center'
            }}>
                <span>{lines.length} lines</span>
                <span style={{ marginLeft: '16px' }}>
                    {selectedText ? `${selectedText.length} characters selected` : 'Ready'}
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    {localContent.includes('TODO') && 'TODO found'}
                    {localContent.includes('FIXME') && 'FIXME found'}
                    {localContent.includes('BUG') && 'Bug found'}
                </span>
            </div>

            {/* Find/Replace Dialog */}
            {showFindDialog && (
                <div className="find-dialog" style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #c0c0c0',
                    padding: '8px',
                    zIndex: 1000,
                    minWidth: '300px'
                }}>
                    <div style={{ marginBottom: '8px', fontWeight: 'bold' }}>Find and Replace</div>
                    
                    <div style={{ marginBottom: '4px' }}>
                        <label style={{ fontSize: '8pt', marginRight: '8px' }}>Find:</label>
                        <input
                            type="text"
                            value={findText}
                            onChange={(e) => setFindText(e.target.value)}
                            style={{
                                fontSize: '8pt',
                                padding: '2px',
                                border: '1px inset #c0c0c0'
                            }}
                        />
                    </div>
                    
                    <div style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '8pt', marginRight: '8px' }}>Replace:</label>
                        <input
                            type="text"
                            value={replaceText}
                            onChange={(e) => setReplaceText(e.target.value)}
                            style={{
                                fontSize: '8pt',
                                padding: '2px',
                                border: '1px inset #c0c0c0'
                            }}
                        />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={findAndReplace} style={buttonStyle}>Replace All</button>
                        <button onClick={() => setShowFindDialog(false)} style={buttonStyle}>Close</button>
                    </div>
                </div>
            )}

            {/* Syntax Highlighting Overlay */}
            <style jsx>{`
                .syntax-keyword { color: #0000ff; font-weight: bold; }
                .syntax-comment { color: #008000; }
                .syntax-string { color: #a31515; }
                .syntax-number { color: #000000; }
                .syntax-type { color: #2b91af; }
            `}</style>
        </div>
    );
};

const buttonStyle = {
    fontSize: '8pt',
    padding: '2px 8px',
    backgroundColor: '#c0c0c0',
    border: '2px outset #c0c0c0',
    cursor: 'pointer'
};

export default CodeEditor;