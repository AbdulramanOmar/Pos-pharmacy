export default function Card({ children, className = "", padding = true, ...props }) {
  return (
    <div
      className={`bg-white rounded-[22px] border border-[#E8ECEA] shadow-[0_1px_2px_rgba(11,43,38,0.03),0_10px_26px_-14px_rgba(11,43,38,0.06)] ${
        padding ? "p-6" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
