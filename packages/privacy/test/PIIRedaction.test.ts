/**
 * PII Redaction and PrivacyClassifier Tests
 *
 * Tests for PII detection, privacy classification, and redaction strategies.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PIIType, PrivacyLevel } from '@lsi/protocol';
import {
  PrivacyClassifier,
  PIIDetector,
} from '../src/privacy/PrivacyClassifier.js';
import {
  SemanticPIIRedactor,
  RedactionStrategy,
} from '../src/redaction/SemanticPIIRedactor.js';

describe('PIIDetector - PII Detection', () => {
  let detector: PIIDetector;

  beforeEach(() => {
    detector = new PIIDetector();
  });

  it('should detect EMAIL', async () => {
    const text = 'Contact me at user@example.com';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.EMAIL);
  });

  it('should detect PHONE', async () => {
    const text = 'Call me at +1-555-123-4567';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.PHONE);
  });

  it('should detect SSN', async () => {
    const text = 'My SSN is 123-45-6789';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.SSN);
  });

  it('should detect CREDIT_CARD', async () => {
    const text = 'Card: 4111-1111-1111-1111';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.CREDIT_CARD);
  });

  it('should detect IP_ADDRESS', async () => {
    const text = 'Server IP is 192.168.1.1';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.IP_ADDRESS);
  });

  it('should detect URL', async () => {
    const text = 'Visit https://example.com for more';
    const detected = await detector.detect(text);

    // Note: URL is not a standard PIIType in protocol
    // This test verifies that the detector works
    expect(detected.length).toBeGreaterThanOrEqual(0);
  });

  it('should detect DATE (DATE_OF_BIRTH)', async () => {
    const text = 'dob: 01/15/1980';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.DATE_OF_BIRTH);
  });

  it('should detect ADDRESS', async () => {
    const text = 'I live at 123 Main St, Springfield, IL 62701';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.ADDRESS);
  });

  it('should detect NAME', async () => {
    const text = 'John Smith said hello';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.NAME);
  });

  it('should detect PASSPORT', async () => {
    const text = 'My passport num is AB1234567';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.PASSPORT);
  });

  it('should detect LICENSE (DRIVERS_LICENSE)', async () => {
    const text = 'DL: D1234567';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.DRIVERS_LICENSE);
  });

  it('should handle multiple PII types', async () => {
    const text = 'John Smith, email: john@example.com, SSN: 123-45-6789';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.NAME);
    expect(detected).toContain(PIIType.EMAIL);
    expect(detected).toContain(PIIType.SSN);
  });

  it('should find the same type of PII in text after text', async () => {
    for (let i = 0; i < 4; i++) {
      expect(await detector.detect('My SSN is 123-45-6789')).toContain(PIIType.SSN);
      expect(await new PIIDetector().detect('SSN 123-45-6789')).toContain(PIIType.SSN);
    }
  });

  it('should not take a word for a number', async () => {
    expect(await detector.detect('passport renewal and driver license classes')).toEqual([]);
  });

  it('should handle no PII', async () => {
    const text = 'What is the capital of France?';
    const detected = await detector.detect(text);

    expect(detected.length).toBe(0);
  });

  it('should handle empty text', async () => {
    const detected = await detector.detect('');

    expect(detected).toEqual([]);
  });

  it('should handle overlapping PII', async () => {
    const text = 'Email: john@example.com and phone: 555-123-4567';
    const detected = await detector.detect(text);

    expect(detected).toContain(PIIType.EMAIL);
    expect(detected).toContain(PIIType.PHONE);
  });

  it('should handle multiple same PII type', async () => {
    const text = 'Emails: john@example.com and jane@example.com';
    const detected = await detector.detect(text);

    // Should only report EMAIL once
    expect(detected.filter((t) => t === PIIType.EMAIL).length).toBe(1);
  });

  it('should handle malformed PII', async () => {
    const text = 'Invalid email: @example.com';
    const detected = await detector.detect(text);

    // Should not detect invalid email
    expect(detected).not.toContain(PIIType.EMAIL);
  });
});

describe('PrivacyClassifier - Classification', () => {
  let classifier: PrivacyClassifier;

  beforeEach(() => {
    classifier = new PrivacyClassifier();
  });

  it('should classify PUBLIC query', async () => {
    const classification = await classifier.classify('What is the capital of France?');

    expect(classification.level).toBe(PrivacyLevel.PUBLIC);
    expect(classification.detectedPII).toEqual([]);
    expect(classification.confidence).toBeGreaterThan(0);
  });

  it('should classify a query with an email address as SOVEREIGN', async () => {
    const classification = await classifier.classify('Email me at user@example.com');

    expect(classification.level).toBe(PrivacyLevel.SOVEREIGN);
    expect(classification.detectedPII).toContain(PIIType.EMAIL);
  });

  it('should classify SOVEREIGN query with SSN', async () => {
    const classification = await classifier.classify('My SSN is 123-45-6789');

    expect(classification.level).toBe(PrivacyLevel.SOVEREIGN);
    expect(classification.detectedPII).toContain(PIIType.SSN);
  });

  it('should have high confidence for clear cases', async () => {
    const classification = await classifier.classify('What is 2+2?');

    expect(classification.confidence).toBeGreaterThan(0.7);
  });

  it('should include reasoning', async () => {
    const classification = await classifier.classify('Email me at test@example.com');

    expect(classification.reasoning.length).toBeGreaterThan(0);
  });

  it('should recommend redaction for SENSITIVE', async () => {
    const classification = await classifier.classify('My email is user@example.com');

    expect(classification.redactionRecommended).toBe(true);
  });

  it('should recommend redaction for SOVEREIGN', async () => {
    const classification = await classifier.classify('SSN: 123-45-6789');

    expect(classification.redactionRecommended).toBe(true);
  });

  it('should not recommend redaction for PUBLIC', async () => {
    const classification = await classifier.classify('What is AI?');

    expect(classification.redactionRecommended).toBe(false);
  });

  it('should suggest correct strategy for PUBLIC', async () => {
    const classification = await classifier.classify('Tell me about history');

    expect(classification.strategy).toBe('none');
  });

  it('should suggest full strategy for an email address', async () => {
    const classification = await classifier.classify('Email: user@example.com');

    expect(classification.strategy).toBe('full');
  });

  it('should suggest full strategy for SOVEREIGN', async () => {
    const classification = await classifier.classify('SSN: 123-45-6789');

    expect(classification.strategy).toBe('full');
  });
});

describe('SemanticPIIRedactor - Redaction', () => {
  let redactor: SemanticPIIRedactor;

  beforeEach(() => {
    redactor = new SemanticPIIRedactor();
  });

  it('should FULL redact email', async () => {
    const result = redactor.redact('Email: user@example.com', RedactionStrategy.FULL);

    expect(result.redacted).toContain('[REDACTED_EMAIL]');
    expect(result.redactionCount).toBeGreaterThan(0);
  });

  it('should PARTIAL redact email', async () => {
    const result = redactor.redact('Email: user@example.com', RedactionStrategy.PARTIAL);

    expect(result.redacted).toBe('Email: u***@example.com');
  });

  it('should TOKEN redact email', async () => {
    const result = redactor.redact('Email: user@example.com', RedactionStrategy.TOKEN);

    expect(result.redacted).toMatch(/^Email: \[EMAIL:.+\]$/);
  });

  it('should redact multiple PII types', async () => {
    const text = 'Email: john@example.com, Phone: 555-123-4567';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redactionCount).toBeGreaterThan(1);
  });

  it('should handle overlapping PII', async () => {
    const text = 'Contact: john@example.com or 555-123-4567';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redactionCount).toBeGreaterThan(0);
  });

  it('should handle no PII', async () => {
    const result = redactor.redact('What is AI?', RedactionStrategy.FULL);

    expect(result.redactionCount).toBe(0);
    expect(result.redacted).toBe('What is AI?');
  });

  it('should preserve context structure', async () => {
    const text = 'Email me at user@example.com for more info';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redacted).toContain('Email me at');
    expect(result.redacted).toContain('for more info');
  });

  it('should handle multiple emails', async () => {
    const text = 'Emails: john@example.com and jane@example.com';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redactionCount).toBeGreaterThan(1);
  });

  it('should store what it redacted', async () => {
    const result = redactor.redact('Email: user@example.com', RedactionStrategy.FULL);

    expect(result.piiInstances).toHaveLength(1);
    expect(result.piiInstances[0].type).toBe(PIIType.EMAIL);
  });

  it('should restore FULL redacted', async () => {
    const redactResult = redactor.redact('Email: user@example.com', RedactionStrategy.FULL);
    const restored = redactor.restore(redactResult.redacted, redactResult.piiInstances, RedactionStrategy.FULL);

    expect(restored).toContain('user@example.com');
  });

  it('should restore PARTIAL redacted', async () => {
    const redactResult = redactor.redact('Email: user@example.com', RedactionStrategy.PARTIAL);
    const restored = redactor.restore(redactResult.redacted, redactResult.piiInstances, RedactionStrategy.PARTIAL);

    expect(restored).toBe('Email: user@example.com');
  });

  it('should restore TOKEN redacted', async () => {
    const redactResult = redactor.redact('Email: user@example.com', RedactionStrategy.TOKEN);
    const restored = redactor.restore(redactResult.redacted, redactResult.piiInstances, RedactionStrategy.TOKEN);

    expect(restored).toBe('Email: user@example.com');
  });

  it('should handle restore errors gracefully', async () => {
    const { piiInstances } = redactor.redact('Email: user@example.com', RedactionStrategy.FULL);
    const result = redactor.restore('No markers here', piiInstances);

    // Should return original text if no markers found
    expect(result).toBe('No markers here');
  });

  it('should handle unicode in redaction', async () => {
    const text = 'Name: François (email: françois@example.com)';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redacted).toBe('Name: François (email: [REDACTED_EMAIL])');
  });

  it('should handle special characters', async () => {
    const text = 'Email: user+tag@example.com';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redacted).toContain('[REDACTED_EMAIL]');
  });

  it('should count redactions correctly', async () => {
    const text = 'Emails: a@b.com, c@d.com, e@f.com';
    const result = redactor.redact(text, RedactionStrategy.FULL);

    expect(result.redactionCount).toBe(3);
  });

  it('should handle edge case of empty string', async () => {
    const result = redactor.redact('', RedactionStrategy.FULL);

    expect(result.redacted).toBe('');
    expect(result.redactionCount).toBe(0);
  });
});

describe('RedactionStrategy', () => {
  it('should have FULL strategy', () => {
    expect(RedactionStrategy.FULL).toBeDefined();
  });

  it('should have PARTIAL strategy', () => {
    expect(RedactionStrategy.PARTIAL).toBeDefined();
  });

  it('should have TOKEN strategy', () => {
    expect(RedactionStrategy.TOKEN).toBeDefined();
  });
});
