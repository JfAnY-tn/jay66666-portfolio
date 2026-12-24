import { useLibrary } from '../../context/Library';
import { useState } from 'react';
import { validateName, validateEmail, validateSubject, validateMessage } from '../../utils/validation';
import Button from './Button';

const initialState = { name: '', email: '', subject: '', message: '' };

export default function ContactForm() {
  const { saved, toggleSaved, play } = useLibrary();
  const references = saved.map(item => "《" + item.title + "》").join("、");
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(null);
  const handleChange = (e) => {
    setBrief("");
    setCopied(null);
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const fieldErrors = {
      name: validateName(values.name),
      email: validateEmail(values.email),
      subject: validateSubject(values.subject),
      message: validateMessage(values.message),
    };

    const hasError = Object.values(fieldErrors).some(Boolean);
    setErrors(fieldErrors);

    if (hasError) {
      const firstError = Object.keys(fieldErrors).find((k) => fieldErrors[k]);
      const el = document.getElementById(`field-${firstError}`);
      el?.focus();
      return;
    }

    setBrief([values.subject.trim(), values.message.trim(), values.name.trim(), values.email.trim()].join("\n\n"));
  };

  const output = references ? brief + "\n\n参考作品：" + references : brief;
  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(output);
    } catch {
      setCopied(false);
    }
  };

  const fieldClass = (name) =>
    `w-full rounded-xl border bg-white dark:bg-cinema-dark/50 px-4 py-3 text-sm text-gray-800 dark:text-cinema-text placeholder:text-gray-400 dark:placeholder:text-cinema-text-muted/50 focus:outline-none focus:ring-2 focus:ring-vivid-purple-500/50 transition-colors ${
      errors[name] ? 'border-hot-pink-500' : 'border-gray-200 dark:border-cinema-surface hover:border-gray-300 dark:hover:border-cinema-surface-hover'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="reference-list">
        <h3>参考作品 · {saved.length}</h3>
        {saved.length === 0 && <a href="#portfolio">去作品集挑选参考片 ↗</a>}
        {saved.map(item => (
          <div key={item.id}>
            <button type="button" onClick={() => play(item, saved)}>▶　{item.title}</button>
            <button type="button" aria-label={"移除" + item.title} onClick={() => toggleSaved(item.id)}>×</button>
          </div>
        ))}
      </div>
      {/* Name */}
      <div>
        <label htmlFor="field-name" className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-cinema-text">
          姓名 <span className="text-hot-pink-500">*</span>
        </label>
        <input
          id="field-name"
          name="name"
          required
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "error-name" : undefined}
          type="text"
          value={values.name}
          onChange={handleChange}
          autoComplete="name" placeholder="你的名字"
          className={fieldClass('name')}
        />
        {errors.name && (
          <p id="error-name" role="alert" className="mt-1 text-xs text-hot-pink-500">{errors.name}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="field-email" className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-cinema-text">
          邮箱 <span className="text-hot-pink-500">*</span>
        </label>
        <input
          id="field-email"
          name="email"
          required
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "error-email" : undefined}
          type="email"
          value={values.email}
          onChange={handleChange}
          autoComplete="email" placeholder="your@email.com"
          className={fieldClass('email')}
        />
        {errors.email && (
          <p id="error-email" role="alert" className="mt-1 text-xs text-hot-pink-500">{errors.email}</p>
        )}
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="field-subject" className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-cinema-text">
          主题 <span className="text-hot-pink-500">*</span>
        </label>
        <input
          id="field-subject"
          name="subject"
          required
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? "error-subject" : undefined}
          type="text"
          value={values.subject}
          onChange={handleChange}
          placeholder="项目类型"
          className={fieldClass('subject')}
        />
        {errors.subject && (
          <p id="error-subject" role="alert" className="mt-1 text-xs text-hot-pink-500">{errors.subject}</p>
        )}
      </div>

      {/* Message */}
      <div>
        <label htmlFor="field-message" className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-cinema-text">
          留言内容 <span className="text-hot-pink-500">*</span>
        </label>
        <textarea
          id="field-message"
          name="message"
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "error-message" : undefined}
          rows={4}
          value={values.message}
          onChange={handleChange}
          placeholder="请描述你的项目需求、预算和时间要求..."
          className={`${fieldClass('message')} resize-none`}
        />
        {errors.message && (
          <p id="error-message" role="alert" className="mt-1 text-xs text-hot-pink-500">{errors.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full">生成项目简报</Button>
      <p className="text-xs leading-5 opacity-75">只在本页整理内容。生成后，请自行通过邮箱或微信发送。</p>
      {brief && <div className="brief">
        <label htmlFor="brief-output">项目简报</label>
        <textarea id="brief-output" readOnly rows={7} value={output} onFocus={e => e.target.select()} />
        <button type="button" onClick={copyBrief}>复制简报</button>
        <p role="status">{copied === output ? "已复制。请粘贴到邮件或微信中发送。" : copied === false ? "请选中上方简报文字，手动复制。" : ""}</p>
      </div>}
    </form>
  );
}
