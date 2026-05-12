export default function Button({ children, variant = 'primary', onClick, className = '', style = {} }) {
  const baseClass = 'btn';
  const variantClass = `btn-${variant}`;
  
  return (
    <button 
      className={`${baseClass} ${variantClass} ${className}`}
      onClick={onClick}
      style={style}
    >
      {children}
    </button>
  );
}
