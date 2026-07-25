import { describe, it, expect } from 'vitest';
import { 
  median, 
  percentile, 
  calculatePercentage, 
  calculatePrecision, 
  calculateRecall, 
  calculateAverage, 
  calculateThroughput 
} from '../benchmarks/statistics/calculations';
import { evaluatePass } from '../benchmarks/statistics/aggregation';

describe('Benchmark Statistical Calculations', () => {
  describe('median', () => {
    it('returns 0 for empty arrays', () => {
      expect(median([])).toBe(0);
    });

    it('calculates median for odd-length array', () => {
      expect(median([10, 30, 20])).toBe(20);
    });

    it('calculates median for even-length array', () => {
      expect(median([10, 20, 30, 40])).toBe(25);
    });
  });

  describe('percentile', () => {
    it('returns 0 for empty arrays', () => {
      expect(percentile([], 95)).toBe(0);
    });

    it('calculates 95th percentile correctly', () => {
      const values = Array.from({ length: 100 }, (_, i) => i + 1);
      expect(percentile(values, 95)).toBe(95);
    });

    it('handles 0 and 100 boundaries', () => {
      const values = [5, 10, 15, 20];
      expect(percentile(values, 0)).toBe(5);
      expect(percentile(values, 100)).toBe(20);
    });
  });

  describe('calculatePercentage', () => {
    it('calculates parsing success rate correctly', () => {
      expect(calculatePercentage(6208, 6241)).toBe(99.47);
    });

    it('handles 0 total safely', () => {
      expect(calculatePercentage(10, 0)).toBe(0);
    });
  });

  describe('precision and recall', () => {
    it('calculates precision TP / (TP + FP)', () => {
      expect(calculatePrecision(90, 10)).toBe(90.00);
    });

    it('calculates recall TP / (TP + FN)', () => {
      expect(calculateRecall(80, 20)).toBe(80.00);
    });

    it('handles 0 denominators safely', () => {
      expect(calculatePrecision(0, 0)).toBe(0);
      expect(calculateRecall(0, 0)).toBe(0);
    });
  });

  describe('calculateAverage and calculateThroughput', () => {
    it('calculates average Likert ratings', () => {
      expect(calculateAverage([4, 5, 4, 3])).toBe(4);
    });

    it('calculates throughput in items/sec', () => {
      expect(calculateThroughput(600, 10000)).toBe(60.00);
    });
  });

  describe('evaluatePass', () => {
    it('evaluates >= target operators', () => {
      expect(evaluatePass(99, 99.31, '>=')).toBe(true);
      expect(evaluatePass(99, 98.50, '>=')).toBe(false);
    });

    it('evaluates < target operators', () => {
      expect(evaluatePass(500, 118, '<')).toBe(true);
      expect(evaluatePass(500, 650, '<')).toBe(false);
    });

    it('returns null when unmeasured', () => {
      expect(evaluatePass(99, null, '>=')).toBe(null);
    });
  });
});
