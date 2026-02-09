import { useState } from 'react';
import './App.css';

function App() {
  // 1. ESTADO DE LAS CARPETAS (Ahora son dinámicas)
  const [carpetas, setCarpetas] = useState(['Todas', 'Naturaleza', 'Urbano', 'Tecnología']);
  
  const [fotos, setFotos] = useState([
    { id: 1, url: "https://picsum.photos/id/10/800/600", titulo: "Bosque Niebla", carpeta: "Naturaleza" },
    { id: 2, url: "https://picsum.photos/id/1015/800/600", titulo: "Río Azul", carpeta: "Naturaleza" },
    { id: 3, url: "https://picsum.photos/id/103/800/600", titulo: "Mis Zapatillas", carpeta: "Urbano" },
  ]);

  const [carpetaActual, setCarpetaActual] = useState('Todas');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  
  // Inputs
  const [nuevaCarpetaNombre, setNuevaCarpetaNombre] = useState('');
  const [modoCarga, setModoCarga] = useState('url'); 
  const [nuevaUrl, setNuevaUrl] = useState('');
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [fotoCarpeta, setFotoCarpeta] = useState(''); // Carpeta seleccionada para la nueva foto

  // --- GESTIÓN DE CARPETAS ---

  // A. Crear Carpeta
  const crearCarpeta = (e) => {
    e.preventDefault();
    if (!nuevaCarpetaNombre.trim()) return;
    if (carpetas.includes(nuevaCarpetaNombre)) return alert("¡Esa carpeta ya existe!");

    setCarpetas([...carpetas, nuevaCarpetaNombre]);
    setNuevaCarpetaNombre('');
  };

  // B. Eliminar Carpeta
  const eliminarCarpetaActual = () => {
    if (carpetaActual === 'Todas') return;
    if (!window.confirm(`¿Seguro que quieres eliminar la carpeta "${carpetaActual}"? Las fotos no se borrarán, pero se quedarán sin categoría.`)) return;

    // 1. Eliminamos la carpeta de la lista
    const nuevasCarpetas = carpetas.filter(c => c !== carpetaActual);
    setCarpetas(nuevasCarpetas);

    // 2. Movemos las fotos a una categoría genérica o las dejamos huérfanas
    // (En este caso, simplemente mantenemos las fotos, pero ya no aparecerán en filtros específicos)
    // Opcional: Podríamos borrar las fotos también si quisieras.
    
    // 3. Volvemos a 'Todas'
    setCarpetaActual('Todas');
  };

  // C. Renombrar Carpeta
  const renombrarCarpetaActual = () => {
    if (carpetaActual === 'Todas') return;
    const nuevoNombre = prompt("Nuevo nombre para la carpeta:", carpetaActual);
    
    if (nuevoNombre && nuevoNombre !== carpetaActual) {
      if (carpetas.includes(nuevoNombre)) return alert("Ese nombre ya existe");

      // 1. Actualizar lista de carpetas
      const carpetasActualizadas = carpetas.map(c => c === carpetaActual ? nuevoNombre : c);
      setCarpetas(carpetasActualizadas);

      // 2. ACTUALIZAR LAS FOTOS (Esto es clave: migrar las fotos a la nueva carpeta)
      const fotosActualizadas = fotos.map(foto => 
        foto.carpeta === carpetaActual ? { ...foto, carpeta: nuevoNombre } : foto
      );
      setFotos(fotosActualizadas);

      // 3. Mantenernos en la carpeta (ahora con nuevo nombre)
      setCarpetaActual(nuevoNombre);
    }
  };


  // --- GESTIÓN DE FOTOS ---

  const manejarArchivo = (e) => {
    const file = e.target.files[0];
    if (file) setNuevaUrl(URL.createObjectURL(file));
  };

  const agregarFoto = (e) => {
    e.preventDefault();
    if (!nuevaUrl) return alert("Falta la imagen");
    
    // Si no seleccionó carpeta, usamos la actual (o la primera disponible si estamos en 'Todas')
    const carpetaDestino = fotoCarpeta || (carpetaActual === 'Todas' ? carpetas[1] : carpetaActual);

    const nuevaFoto = {
      id: Date.now(),
      url: nuevaUrl,
      titulo: nuevoTitulo || "Sin título",
      carpeta: carpetaDestino
    };

    setFotos([nuevaFoto, ...fotos]);
    setNuevaUrl('');
    setNuevoTitulo('');
    setMostrarFormulario(false);
  };

  const eliminarFoto = (id) => {
    if(window.confirm("¿Borrar foto?")) {
      setFotos(fotos.filter(foto => foto.id !== id));
    }
  };

  const fotosFiltradas = carpetaActual === 'Todas' 
    ? fotos 
    : fotos.filter(foto => foto.carpeta === carpetaActual);

  return (
    <div className="app-container">
      
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>📂 Mis Carpetas</h2>
        
        <nav>
          {carpetas.map(carpeta => (
            <button 
              key={carpeta}
              className={carpetaActual === carpeta ? 'active' : ''}
              onClick={() => setCarpetaActual(carpeta)}
            >
              {carpeta === 'Todas' ? '🌎' : '📁'} {carpeta}
            </button>
          ))}
        </nav>

        {/* Pequeño formulario para crear carpeta nueva */}
        <form onSubmit={crearCarpeta} className="folder-form">
          <input 
            type="text" 
            placeholder="Nueva carpeta..." 
            value={nuevaCarpetaNombre}
            onChange={e => setNuevaCarpetaNombre(e.target.value)}
          />
          <button type="submit" disabled={!nuevaCarpetaNombre}>+</button>
        </form>

        <div className="divider"></div>

        <button className="btn-add" onClick={() => setMostrarFormulario(!mostrarFormulario)}>
          {mostrarFormulario ? 'Cancelar' : '📸 Subir Foto'}
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header-flex">
          <h1>{carpetaActual} <span className="counter">({fotosFiltradas.length})</span></h1>
          
          {/* Controles de carpeta (Solo si NO es 'Todas') */}
          {carpetaActual !== 'Todas' && (
            <div className="folder-actions">
              <button onClick={renombrarCarpetaActual} className="btn-action edit" title="Cambiar nombre">
                 ✏️ Renombrar
              </button>
              <button onClick={eliminarCarpetaActual} className="btn-action delete" title="Eliminar carpeta">
                 🗑️ Eliminar
              </button>
            </div>
          )}
        </header>

        {/* FORMULARIO AGREGAR FOTO */}
        {mostrarFormulario && (
          <div className="form-card">
            <h3>Nueva Foto</h3>
            <div className="form-tabs">
              <button type="button" className={modoCarga === 'url' ? 'active' : ''} onClick={() => setModoCarga('url')}>🌐 Link</button>
              <button type="button" className={modoCarga === 'archivo' ? 'active' : ''} onClick={() => setModoCarga('archivo')}>💻 Archivo</button>
            </div>

            <form onSubmit={agregarFoto}>
              {modoCarga === 'url' ? (
                <input type="text" placeholder="URL..." value={nuevaUrl} onChange={e => setNuevaUrl(e.target.value)} autoFocus />
              ) : (
                <input type="file" accept="image/*" onChange={manejarArchivo} className="file-input" />
              )}

              {nuevaUrl && <div className="preview-mini"><img src={nuevaUrl} alt="" /><span>Lista para subir</span></div>}

              <div className="row">
                <input type="text" placeholder="Título" value={nuevoTitulo} onChange={e => setNuevoTitulo(e.target.value)} />
                
                {/* Selector de carpeta al subir */}
                <select value={fotoCarpeta} onChange={e => setFotoCarpeta(e.target.value)} required>
                  <option value="" disabled selected>Elegir Carpeta</option>
                  {carpetas.filter(c => c !== 'Todas').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-save">Guardar</button>
            </form>
          </div>
        )}

        <div className="gallery-grid">
          {fotosFiltradas.map((foto) => (
            <div key={foto.id} className="photo-card">
              <div className="img-wrapper">
                <img src={foto.url} alt={foto.titulo} />
                <button className="btn-delete" onClick={() => eliminarFoto(foto.id)}>×</button>
              </div>
              <div className="card-info">
                <h4>{foto.titulo}</h4>
                <div className="card-meta">
                  <span className="badge">{foto.carpeta}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {fotosFiltradas.length === 0 && <p className="empty-msg">Carpeta vacía.</p>}
      </main>
    </div>
  );
}

export default App;