export default function Paginacion({ paginaActual, totalPaginas, onCambiarPagina }) {
  if (totalPaginas <= 1) return null;
 
  return (
    <div className="paginacion">
      <button
        className="paginacion-btn"
        onClick={() => onCambiarPagina(paginaActual - 1)}
        disabled={paginaActual === 1}
        aria-label="Página anterior"
      >
        &#8249;
      </button>
 
      <span className="paginacion-info">
        Página <strong>{paginaActual}</strong> de {totalPaginas}
      </span>
 
      <button
        className="paginacion-btn"
        onClick={() => onCambiarPagina(paginaActual + 1)}
        disabled={paginaActual === totalPaginas}
        aria-label="Página siguiente"
      >
        &#8250;
      </button>
    </div>
  );
}