import { describe, expect, test } from 'vitest'
import {
  sinErrores,
  validarConfirmacion,
  validarEmail,
  validarFormularioCarta,
  validarFormularioCuenta,
  validarImagen,
  validarNombre,
  validarPassword,
  validarPrecio
} from '../utils/validaciones'

describe('Validaciones de formularios', () => {
  test('correo: obligatorio y con formato válido', () => {
    expect(validarEmail('')).toBe('Escribe tu correo electrónico.')
    expect(validarEmail('   ')).toBe('Escribe tu correo electrónico.')
    expect(validarEmail('sin-arroba')).toMatch(/correo válido/)
    expect(validarEmail('a@b')).toMatch(/correo válido/)
    expect(validarEmail(`${'a'.repeat(250)}@b.cl`)).toMatch(/correo válido/)
    expect(validarEmail('  ash@pokestore.cl ')).toBe('')
  })

  test('contraseña: obligatoria y de 6 caracteres solo al registrarse', () => {
    expect(validarPassword('')).toBe('Escribe tu contraseña.')
    expect(validarPassword('123')).toBe('')
    expect(validarPassword('123', { registro: true })).toBe('La contraseña debe tener al menos 6 caracteres.')
    expect(validarPassword('123456', { registro: true })).toBe('')
    expect(validarPassword('x'.repeat(257))).toMatch(/256/)
  })

  test('confirmación de contraseña', () => {
    expect(validarConfirmacion('123456', '')).toBe('Repite tu contraseña.')
    expect(validarConfirmacion('123456', '654321')).toBe('Las contraseñas no coinciden.')
    expect(validarConfirmacion('123456', '123456')).toBe('')
  })

  test('nombre: obligatorio y con largo máximo', () => {
    expect(validarNombre('  ')).toBe('Escribe un nombre.')
    expect(validarNombre('x'.repeat(61))).toBe('El nombre no puede tener más de 60 caracteres.')
    expect(validarNombre('x'.repeat(41), 40)).toBe('El nombre no puede tener más de 40 caracteres.')
    expect(validarNombre('Ash')).toBe('')
  })

  test.each(['', '0', '-5', '12.5', '1.000', 'abc'])('precio inválido: "%s"', (precio) => {
    expect(validarPrecio(precio)).not.toBe('')
  })

  test('precio válido', () => {
    expect(validarPrecio('15000')).toBe('')
    expect(validarPrecio(15000)).toBe('')
  })

  test('imagen: opcional, pero si viene debe ser una URL', () => {
    expect(validarImagen('')).toBe('')
    expect(validarImagen('/img/pikachu.png')).toBe('')
    expect(validarImagen('https://images.pokemontcg.io/base1/58.png')).toBe('')
    expect(validarImagen('pikachu.png')).toMatch(/URL/)
    expect(validarImagen('javascript:alert(1)')).toMatch(/URL/)
  })

  test('formulario de cuenta según el modo', () => {
    const vacio = { nombre: '', email: '', password: '', confirmacion: '' }
    expect(Object.keys(validarFormularioCuenta({ ...vacio, modo: 'login' }))).toEqual(['email', 'password'])
    expect(Object.keys(validarFormularioCuenta({ ...vacio, modo: 'recover' }))).toEqual(['email'])
    const registro = validarFormularioCuenta({ ...vacio, modo: 'register' })
    expect(Object.keys(registro).sort()).toEqual(['confirmacion', 'email', 'nombre', 'password'])
    expect(sinErrores(registro)).toBe(false)
    expect(
      sinErrores(
        validarFormularioCuenta({
          modo: 'register',
          nombre: 'Ash',
          email: 'ash@pokestore.cl',
          password: '123456',
          confirmacion: '123456'
        })
      )
    ).toBe(true)
  })

  test('formulario de carta', () => {
    const errores = validarFormularioCarta({ name: '', type: 'dragon', price: '0', image: 'x' })
    expect(errores).toEqual({
      name: 'Escribe un nombre.',
      type: 'Elige un tipo de la lista.',
      price: expect.stringMatching(/entero/),
      image: expect.stringMatching(/URL/)
    })
    expect(sinErrores(validarFormularioCarta({ name: 'Pikachu', type: 'electrico', price: '15000', image: '' }))).toBe(true)
  })
})
