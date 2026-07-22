export interface DetectionRule {
  id: string;
  version: number;
  name: string;
  category: 'authentication' | 'identity' | 'attachment' | 'temporal' | 'structure' | 'content' | 'correlation';
  severity: 'info' | 'low' | 'medium' | 'high';
  description: string;
}

export const RuleRegistry: Record<string, DetectionRule> = {
  'AUTH-001': {
    id: 'AUTH-001',
    version: 1,
    name: 'SPF Hard Failure',
    category: 'authentication',
    severity: 'high',
    description: 'Sender Policy Framework (SPF) validation resulted in a hard failure, indicating the sending IP is not authorized.'
  },
  'AUTH-002': {
    id: 'AUTH-002',
    version: 1,
    name: 'DKIM Failure',
    category: 'authentication',
    severity: 'high',
    description: 'DomainKeys Identified Mail (DKIM) signature validation failed, suggesting tampering or misconfiguration.'
  },
  'AUTH-003': {
    id: 'AUTH-003',
    version: 1,
    name: 'DMARC Failure',
    category: 'authentication',
    severity: 'high',
    description: 'Domain-based Message Authentication, Reporting, and Conformance (DMARC) validation failed.'
  },
  'IDENT-001': {
    id: 'IDENT-001',
    version: 1,
    name: 'From / Reply-To Domain Mismatch',
    category: 'identity',
    severity: 'medium',
    description: 'The domain in the visible From address differs from the Reply-To domain.'
  },
  'IDENT-002': {
    id: 'IDENT-002',
    version: 1,
    name: 'From / Return-Path Mismatch',
    category: 'identity',
    severity: 'medium',
    description: 'The visible From address does not match the envelope Return-Path address.'
  },
  'IDENT-003': {
    id: 'IDENT-003',
    version: 1,
    name: 'Authentication Alignment Anomaly',
    category: 'identity',
    severity: 'high',
    description: 'The domain used for DKIM/SPF authentication does not align with the visible From address.'
  },
  'FILE-001': {
    id: 'FILE-001',
    version: 1,
    name: 'Potentially Risky Attachment Type',
    category: 'attachment',
    severity: 'high',
    description: 'An attachment uses an executable or potentially dangerous file extension.'
  },
  'FILE-002': {
    id: 'FILE-002',
    version: 1,
    name: 'Double Extension',
    category: 'attachment',
    severity: 'medium',
    description: 'An attachment has multiple file extensions, a common technique to hide the true file type.'
  },
  'TIME-001': {
    id: 'TIME-001',
    version: 1,
    name: 'Date / Received Inconsistency',
    category: 'temporal',
    severity: 'medium',
    description: 'The purported Date header significantly deviates from the timeline established by the Received headers.'
  },
  'STRUCT-001': {
    id: 'STRUCT-001',
    version: 1,
    name: 'Missing Message-ID',
    category: 'structure',
    severity: 'low',
    description: 'The email lacks a Message-ID header, which is standard for legitimate email traffic.'
  }
};
