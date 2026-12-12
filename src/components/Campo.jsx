// campo de formulario con su etiqueta, ayuda y mensaje de error.
// si hay error, el campo lleva la clase campo-invalido (borde rojo) y el mensaje
// usa .form-error (layout.css). conecta la ayuda y el error con aria-describedby para los lectores de pantalla.
// - as: 'input' (por defecto) o 'select' (las opciones van como children)
// - error: mensaje de error ('' si el campo es valido)
// - hint: texto de ayuda que se muestra siempre bajo el campo
export function Campo({ id, label, error = '', hint, as = 'input', className = '', children, ...props }) {
  const describedBy = [hint && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ')
  const fieldProps = {
    id,
    className: `${error ? 'campo-invalido' : ''} ${className}`.trim() || undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
    ...props
  }
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {as === 'select' ? <select {...fieldProps}>{children}</select> : <input {...fieldProps} />}
      {hint && (
        <small id={`${id}-ayuda`} className="form-ayuda">
          {hint}
        </small>
      )}
      {error && (
        <div id={`${id}-error`} className="form-error">
          {error}
        </div>
      )}
    </div>
  )
}
