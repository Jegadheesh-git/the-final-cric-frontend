import { useEffect, useState } from "react";
import * as lookups from "../../data/lookups";
import api from "../../api/axios";

export default function FormRenderer({ step, values, onChange }) {
  const [optionsMap, setOptionsMap] = useState({});

  useEffect(() => {
    step.fields.forEach((field) => {
      if (field.fetch && !optionsMap[field.name]) {
        api.get(field.fetch).then((res) => {
          const raw = res.data?.results ?? res.data;
          const list = Array.isArray(raw) ? raw : [];
          setOptionsMap((prev) => ({
            ...prev,
            [field.name]: list.map((i) => ({
              label: i.name,
              value: i.id,
            })),
          }));
        });
      }
    });
  }, [step.fields]);

  const getOptions = (field) => {
    if (field.optionsKey) {
      return lookups[field.optionsKey] || [];
    }

    if (field.fetch) {
      return optionsMap[field.name] || [];
    }

    return [];
  };


  return (
    <div className="grid grid-cols-3 gap-4 px-8">
      {step.fields.map((field) => {
        const value = values[field.name] ?? "";

        return (
          <div key={field.name} className="flex flex-col gap-4">
            {/* LABEL */}
            <label className="text-sm opacity-80">
              {field.displayName || field.name}
            </label>

            {/* TEXT INPUT */}
            {field.type === "text" && (
              <input
                type={field.inputType || "text"}
                value={value}
                onChange={(e) => onChange(field.name, e.target.value)}
                className="py-2 px-4 border border-gray-700 rounded bg-input-secondary"
              />
            )}

            {/* SELECT */}
            {field.type === "select" && (
              <select
                value={value}
                onChange={(e) => onChange(field.name, e.target.value)}
                className="bg-input-secondary py-2 px-4 rounded border border-gray-700"
              >
                <option value="">Select</option>
                {getOptions(field).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            {/* MULTI SELECT */}
            {field.type === "multiselect" && (
              <select
                multiple
                value={value || []}
                onChange={(e) =>
                  onChange(
                    field.name,
                    Array.from(e.target.selectedOptions).map((o) => o.value),
                  )
                }
              >
                {getOptions(field).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
    </div>
  );
}
