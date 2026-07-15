export function filterEmails(emails, query) {
    if (!query) return emails;
    
    const tokens = query.toLowerCase().split(' ').filter(t => t.length > 0);
    let textTokens = [];
    let rules = { from: [], to: [], subject: [] };
    
    for (const t of tokens) {
        if (t.startsWith('from:')) rules.from.push(t.substring(5));
        else if (t.startsWith('to:')) rules.to.push(t.substring(3));
        else if (t.startsWith('subject:')) rules.subject.push(t.substring(8));
        else textTokens.push(t);
    }
    
    return emails.filter(email => {
        const lowerSubject = (email.subject || '').toLowerCase();
        const lowerFrom = (email.from || '').toLowerCase();
        const lowerTo = (email.to || '').toLowerCase();
        const lowerBody = (email.body || '').toLowerCase();
        
        if (rules.from.length > 0 && !rules.from.some(r => lowerFrom.includes(r))) return false;
        if (rules.to.length > 0 && !rules.to.some(r => lowerTo.includes(r))) return false;
        if (rules.subject.length > 0 && !rules.subject.some(r => lowerSubject.includes(r))) return false;
        
        if (textTokens.length > 0) {
            const matchesText = textTokens.every(t => 
                lowerSubject.includes(t) || lowerFrom.includes(t) || lowerBody.includes(t)
            );
            if (!matchesText) return false;
        }
        
        return true;
    });
}
