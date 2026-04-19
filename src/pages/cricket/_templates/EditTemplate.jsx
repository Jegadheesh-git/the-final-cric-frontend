import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import FormStepper from "../../../components/common/FormStepper";
import FormRenderer from "../../../components/common/FormRenderer";
import { ChevronLeft, ChevronRight } from "lucide-react";


export default function EditTemplate({
  title,
  schema,
  fetchFn,
  updateFn,
  redirectPath,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFn(id).then((res) => setValues(res.data));
  }, [id, fetchFn]);

  if (!values) return null;

  const next = () => setStep((s) => Math.min(s + 1, schema.steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const save = async () => {
    setSaving(true);
    await updateFn(id, values);
    navigate(redirectPath);
  };

  return (
    <div>
      <h2 className="opacity-50 text-xl">{title}</h2>
      <div className="pb-16 bg-bg-primary mt-8 rounded-lg">
        <FormStepper steps={schema.steps} activeStep={step} />

        <div className="flex flex-col justify-between min-h-96 ">
          <FormRenderer
            step={schema.steps[step]}
            values={values}
            onChange={(k, v) => setValues((prev) => ({ ...prev, [k]: v }))}
          />

          <div className="mt-6 flex gap-4  justify-end px-8">
            {step > 0 && (
              <button
                onClick={prev}
                className="bg-input-secondary px-8 py-2 rounded flex gap-4"
              >
                <ChevronLeft />
                Previous
              </button>
            )}
            {step < schema.steps.length - 1 && (
              <button
                onClick={next}
                className="bg-input-secondary px-8 py-2 rounded flex gap-4"
              >
                Next
                <ChevronRight />
              </button>
            )}
            {step === schema.steps.length - 1 && (
              <button
                disabled={saving}
                onClick={save}
                className="bg-button-primary px-8 py-2 rounded"
              >
                Update
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
