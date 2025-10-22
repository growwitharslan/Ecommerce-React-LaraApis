export default function Button({ name,onClick }) {
  return (
    <button
      className="btn w-50 rounded text-white mx-auto"
      style={{
        backgroundColor: "#001930",
        padding: "12px 0",
        transition: "background-color 0.3s ease, transform 0.3s ease",
      }}
      type="button"
      onMouseEnter={(e) => e.target.style.backgroundColor = "#003d5b"}
      onMouseLeave={(e) => e.target.style.backgroundColor = "#001930"} 
      onClick={onClick}
      >
      {name}
    </button>
  );
}
