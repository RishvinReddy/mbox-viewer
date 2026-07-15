// Parses an MBOX file content into individual raw email strings
export async function parseMbox(file, onProgress) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        const emails = [];
        
        reader.onload = (e) => {
            const content = e.target.result;
            // MBOX files separate emails with a line starting with "From "
            // We use a regex that matches "From " at the beginning of a line
            const delimiter = /(?:^|\r?\n)(?=From )/;
            
            // Split the file content
            const chunks = content.split(delimiter);
            
            // The first chunk might be empty if the file starts exactly with "From "
            for (let i = 0; i < chunks.length; i++) {
                let chunk = chunks[i].trim();
                if (chunk.length > 0) {
                    if (chunk.startsWith('From ')) {
                        // Some mbox parsers strip the "From " envelope, but we keep it for forensics
                        emails.push(chunk);
                    } else if (i === 0) {
                         // Edge case: file doesn't start with From, but it's the first message
                         emails.push(chunk);
                    }
                }
                
                if (onProgress && i % 100 === 0) {
                    onProgress(Math.floor((i / chunks.length) * 100));
                }
            }
            resolve(emails);
        };
        
        reader.onerror = (e) => {
            reject(new Error("Failed to read MBOX file"));
        };
        
        // For very large files, file.text() or stream is better, but FileReader is simpler for V1
        // We will read as text. If the file is > 1GB, this might crash the browser tab.
        // We can refactor to Streams API if needed.
        reader.readAsText(file);
    });
}
