import {describe, expect, it, test} from 'vitest'

import {mat2d} from './mat2d'
import {vec2} from './vec2'

const matA: mat2d = [1, 2, 3, 4, 5, 6]
const matB: mat2d = [7, 8, 9, 10, 11, 12]

test('invert', () => {
	expect(mat2d.invert(matA)).toEqual([-2, 1, 1.5, -0.5, 1, -2])
	expect(mat2d.invert([1, 0, 2, 0, 0, 0])).toEqual(null)
})

test('determinant', () => {
	expect(mat2d.determinant(matA)).toEqual(-2)
	expect(mat2d.determinant([1, 0, 2, 0, 0, 0])).toEqual(0)
})

test('multiply', () => {
	expect(mat2d.multiply(matA, matB)).toEqual([31, 46, 39, 58, 52, 76])
})

test('rotate', () => {
	expect(mat2d.rotate(matA, 90)).toEqual([3, 4, -1, -2, 5, 6])
})

test('scale', () => {
	expect(mat2d.scale(matA, [2, 3])).toEqual([2, 4, 9, 12, 5, 6])
})

test('translate', () => {
	expect(mat2d.translate(matA, [2, 3])).toEqual([1, 2, 3, 4, 16, 22])
})

test('clamp', () => {
	expect(mat2d.clamp([-1, 0.5, 2, -0.5, 3, -2], 0, 1)).toEqual([
		0, 0.5, 1, 0, 1, 0,
	])
	expect(mat2d.clamp01([2, -1, 0, 0.5, 1.5, -0.5])).toEqual([1, 0, 0, 0.5, 1, 0])
	expect(mat2d.clamp11([-2, 0, 1.5, -0.5, 2, -3])).toEqual([
		-1, 0, 1, -0.5, 1, -1,
	])
})

test('frob', () => {
	expect(mat2d.frob(matA)).toEqual(
		Math.sqrt(
			Math.pow(1, 2) +
				Math.pow(2, 2) +
				Math.pow(3, 2) +
				Math.pow(4, 2) +
				Math.pow(5, 2) +
				Math.pow(6, 2) +
				1
		)
	)
})

test('add', () => {
	expect(mat2d.add(matA, matB)).toEqual([8, 10, 12, 14, 16, 18])
})

describe('subtract', () => {
	it('should subtract two matrices', () => {
		expect(mat2d.subtract(matA, matB)).toEqual([-6, -6, -6, -6, -6, -6])
	})
})

test('multiplyScalar', () => {
	expect(mat2d.multiplyScalar(matA, 2)).toEqual([2, 4, 6, 8, 10, 12])
})

test('multiplyScalarAndAdd', () => {
	expect(mat2d.multiplyScalarAndAdd(matA, matB, 0.5)).toEqual([
		4.5, 6, 7.5, 9, 10.5, 12,
	])
})

describe('fromSkew', () => {
	it('should skew [45°, 0°] correctly', () => {
		expect(mat2d.fromSkew([45, 0])).toEqual([1, 0, 1, 1, 0, 0])
	})

	it('should skew [0°, 45°] correctly', () => {
		expect(mat2d.fromSkew([0, 45])).toEqual([1, 1, 0, 1, 0, 0])
	})
})

test('fromTRS', () => {
	const t: vec2 = [2, 3]
	const r: number = 45
	const s: vec2 = [4, 2]

	const R2 = Math.sqrt(2)

	expect(mat2d.fromTRS(t, r, s)).toEqual([2 * R2, 2 * R2, -R2, R2, 2, 3])
})

describe('interpolate', () => {
	const near = (m: mat2d, expected: mat2d) =>
		m.forEach((n, i) => expect(n).toBeCloseTo(expected[i]!, 9))

	it('should give each matrix at its end', () => {
		const a = mat2d.fromTRS([2, 3], 30, [2, 1])
		const b = mat2d.fromTRS([-5, 8], 200, [1, 3])
		near(mat2d.interpolate(a, b, 0), a)
		near(mat2d.interpolate(a, b, 1), b)
	})

	it('should turn without shrinking, the shorter way round', () => {
		const a = mat2d.fromTRS([0, 0], 0)
		const b = mat2d.fromTRS([10, 0], 90)
		near(mat2d.interpolate(a, b, 0.5), mat2d.fromTRS([5, 0], 45))

		// From 170° to -170° is 20° through 180°, not 340° back through 0°
		near(
			mat2d.interpolate(mat2d.fromTRS(null, 170), mat2d.fromTRS(null, -170), 0.5),
			mat2d.fromTRS(null, 180)
		)
	})

	it('should interpolate scale and skew on their own', () => {
		near(
			mat2d.interpolate(mat2d.fromScaling([1, 1]), mat2d.fromScaling([3, 5]), 0.5),
			mat2d.fromScaling([2, 3])
		)
		// x' = x + ky, from k = 0 to k = 1
		near(mat2d.interpolate(mat2d.I, [1, 0, 1, 1, 0, 0], 0.5), [1, 0, 0.5, 1, 0, 0])
	})

	it('should keep a flip a flip', () => {
		const flipped: mat2d = [1, 0, 0, -1, 0, 0]
		near(mat2d.interpolate(flipped, flipped, 0.3), flipped)
	})

	it('should take a matrix that flattens everything', () => {
		const m = mat2d.interpolate(mat2d.zero, mat2d.I, 0.5)
		m.forEach(n => expect(Number.isFinite(n)).toBe(true))
	})
})

describe('exactEquals', () => {
	const matA: mat2d = [0, 1, 2, 3, 4, 5]
	const matB: mat2d = [0, 1, 2, 3, 4, 5]
	const matC: mat2d = [1, 2, 3, 4, 5, 6]

	it('should return true for identical matrices', () => {
		expect(mat2d.exactEquals(matA, matB)).toBe(true)
	})
	it('should return false for different matrices', () => {
		expect(mat2d.exactEquals(matA, matC)).toBe(false)
	})
})

describe('equals', () => {
	const matA: mat2d = [0, 1, 2, 3, 4, 5]
	const matB: mat2d = [0, 1, 2, 3, 4, 5]
	const matC: mat2d = [1, 2, 3, 4, 5, 6]
	const matD: mat2d = [1e-16, 1, 2, 3, 4, 5]

	it('should return true for identical matrices', () => {
		expect(mat2d.equals(matA, matB)).toBe(true)
	})
	it('should return false for different matrices', () => {
		expect(mat2d.equals(matA, matC)).toBe(false)
	})
	it('should return true for close but not identical matrices', () => {
		expect(mat2d.equals(matA, matD)).toBe(true)
	})
})

test('toString', () => {
	expect(mat2d.toString(matA)).toEqual(
		`[1, 2,
 3, 4,
 5, 6]`
	)
	expect(mat2d.toString([1 / 3, -2, 0, 2, 0, 0])).toEqual(
		`[0.33, -2,
 0   ,  2,
 0   ,  0]`
	)
})
