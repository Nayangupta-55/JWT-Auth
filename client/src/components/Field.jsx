import { useState } from "react";

export default function Field({ label, type = "text", ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input type={isPassword && visible ? "text" : type} {...props} />
        {isPassword && (
          <button
            type="button"
            className="peek"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </label>
  );
}
