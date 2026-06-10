import React, { useState } from 'react';
import { Socio } from '../types';
import { Save, ArrowLeft, Camera, AlertCircle, Info } from 'lucide-react';

interface SocioFormProps {
  socio?: Socio; // Empty means add, present means edit
  nextMatriculaReady: string; // e.g. "00031"
  onSave: (memberData: Omit<Socio, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}

export default function SocioForm({ socio, nextMatriculaReady, onSave, onCancel }: SocioFormProps) {
  const [matricula, setMatricula] = useState(socio?.matricula || nextMatriculaReady);
  const [nomeCompleto, setNomeCompleto] = useState(socio?.nomeCompleto || '');
  const [cpf, setCpf] = useState(socio?.cpf || '');
  const [rg, setRg] = useState(socio?.rg || '');
  const [dataNascimento, setDataNascimento] = useState(socio?.dataNascimento || '');
  const [endereco, setEndereco] = useState(socio?.endereco || '');
  const [telefone, setTelefone] = useState(socio?.telefone || '');
  const [email, setEmail] = useState(socio?.email || '');
  const [dataEntrada, setDataEntrada] = useState(socio?.dataEntrada || new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<Socio['status']>(socio?.status || 'Ativo');
  const [observacoes, setObservacoes] = useState(socio?.observacoes || '');
  const [isentoRateio, setIsentoRateio] = useState(socio?.isentoRateio || false);
  const [foto, setFoto] = useState(socio?.foto || '');
  
  // Validation feedback
  const [error, setError] = useState<string | null>(null);

  // Auto-mask CPF as typing: 000.000.000-00
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    // apply mask
    if (value.length > 9) {
      value = value.replace(/^(\D*?\d\D*?\d\D*?\d)(\D*?\d\D*?\d\D*?\d)(\D*?\d\D*?\d\D*?\d)(\d*)$/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
      value = value.replace(/^(\D*?\d\D*?\d\D*?\d)(\D*?\d\D*?\d\D*?\d)(\d*)$/, '$1.$2.$3');
    } else if (value.length > 3) {
      value = value.replace(/^(\D*?\d\D*?\d\D*?\d)(\d*)$/, '$1.$2');
    }
    setCpf(value);
  };

  // Auto format Telefone: (00) 00000-0000
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    if (value.length > 10) {
      value = value.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (value.length > 6) {
      value = value.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    } else if (value.length > 2) {
      value = value.replace(/^(\d{2})(\d*)$/, '($1) $2');
    }
    setTelefone(value);
  };

  // Profile photo file uploader with Base64 encoding
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError('A foto selecionada é muito grande! Escolha um arquivo menor que 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFoto(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const selectPrebuiltAvatar = (id: string) => {
    setFoto(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simple robust checking
    if (!matricula.trim()) {
      setError('Número de matrícula é obrigatório.');
      return;
    }
    if (!nomeCompleto.trim()) {
      setError('O nome completo do sócio é obrigatório.');
      return;
    }
    if (!cpf.trim()) {
      setError('O CPF do sócio é obrigatório.');
      return;
    }
    if (!rg.trim()) {
      setError('O RG do sócio é obrigatório.');
      return;
    }
    if (!dataNascimento) {
      setError('A data de nascimento é obrigatória.');
      return;
    }
    if (!endereco.trim()) {
      setError('O endereço do sócio é obrigatório.');
      return;
    }
    if (!telefone.trim()) {
      setError('O telefone/WhatsApp de contato é obrigatório.');
      return;
    }

    // Call save handler
    onSave({
      id: socio?.id,
      matricula,
      nomeCompleto,
      cpf,
      rg,
      dataNascimento,
      endereco,
      telefone,
      email: email.trim() || undefined,
      dataEntrada,
      status,
      observacoes,
      isentoRateio,
      foto
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4">
      {/* Back button and page title */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <button
            onClick={onCancel}
            className="flex items-center gap-2 text-zinc-650 hover:text-zinc-900 transition-colors text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Cancelar e Voltar
          </button>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display mt-2">
            {socio ? `Editar Sócio: ${socio.nomeCompleto}` : 'Cadastrar Novo Sócio'}
          </h2>
        </div>
      </div>

      {/* Main Form container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm space-y-6">
        
        {/* Error notification */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600 mt-0.5" />
            <div>
              <span className="font-bold block">Invalidez Cadastral</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Row 1: Foto + Matrícula + Status */}
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start border-b border-zinc-100 pb-6">
          <div className="flex flex-col items-center gap-3">
            <div className="relative group cursor-pointer">
              {/* Photo preview block */}
              {foto && foto.startsWith('data:image') ? (
                <img
                  src={foto}
                  alt="Antevisão da foto"
                  className="w-28 h-28 object-cover rounded-full border-4 border-primary-500 shadow-md bg-white"
                />
              ) : foto ? (
                <div className="w-28 h-28 rounded-full bg-linear-to-br from-emerald-600 to-teal-800 text-white font-bold text-3xl flex items-center justify-center border-4 border-primary-500 shadow-md">
                  {nomeCompleto ? nomeCompleto.split(' ').slice(0, 2).map(n=>n[0]).join('').toUpperCase() : 'FT'}
                </div>
              ) : (
                <div className="w-28 h-28 rounded-full bg-zinc-100 text-zinc-400 border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center text-center">
                  <Camera className="w-8 h-8 opacity-70" />
                  <span className="text-[10px] mt-1 font-semibold">Sem foto</span>
                </div>
              )}

              {/* Upload Overlay */}
              <label className="absolute bottom-0 right-0 p-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full border-2 border-white shadow-md cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Camera className="w-4 h-4" />
              </label>
            </div>

            <span className="text-[10px] text-zinc-400 text-center leading-tight">Envie foto JPG/PNG (Max 2MB) ou use iniciais</span>
          </div>

          {/* Form details starting row */}
          <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Número de Matrícula *</label>
              <input
                type="text"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                placeholder="Ex: 00025"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-zinc-800 font-bold focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Situação na Associação *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Socio['status'])}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
              >
                <option value="Ativo">Ativo (Em dia ou regularizado)</option>
                <option value="Inadimplente">Inadimplente (Faturas/Mensalidades pendentes)</option>
                <option value="Desligado">Desligado (Não pertence mais ao quadro)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Nome Completo do Sócio *</label>
              <input
                type="text"
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                placeholder="Ex: José da Silva de Oliveira"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 2: Personal Docs */}
        <div className="space-y-4">
          <h4 className="text-sm font-extrabold text-zinc-800 uppercase flex items-center gap-1">
            <span className="w-1.5 h-3.5 bg-primary-600 rounded-xs" /> Documentos Pessoais
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">CPF *</label>
              <input
                type="text"
                value={cpf}
                onChange={handleCpfChange}
                placeholder="000.000.000-00"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Registro Geral (RG) *</label>
              <input
                type="text"
                value={rg}
                onChange={(e) => setRg(e.target.value)}
                placeholder="Ex: MG-12.345.678"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Data de Nascimento *</label>
              <input
                type="date"
                value={dataNascimento}
                onChange={(e) => setDataNascimento(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 3: Contact & Address */}
        <div className="space-y-4">
          <h4 className="text-sm font-extrabold text-zinc-800 uppercase flex items-center gap-1">
            <span className="w-1.5 h-3.5 bg-primary-600 rounded-xs" /> Contato e Residência
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Telefone / WhatsApp *</label>
              <input
                type="text"
                value={telefone}
                onChange={handleTelefoneChange}
                placeholder="(31) 90000-0000"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">E-mail (Opcional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@trabalhador.com"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Data de Entrada na Associação *</label>
              <input
                type="date"
                value={dataEntrada}
                onChange={(e) => setDataEntrada(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Endereço Rural / Lote / Setor *</label>
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Ex: Lote 14, Chácara Boa Vista, Setor A - Assentamento Nossas Conquistas"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 4: Pump Light settings */}
        <div className="bg-primary-50 border border-primary-200 rounded-2xl p-4 md:p-5">
          <h4 className="text-sm font-extrabold text-primary-900 uppercase flex items-center gap-1">
            <span className="w-1.5 h-3.5 bg-primary-600 rounded-xs" /> Regra de Rateio da Bomba de Água
          </h4>
          <p className="text-xs text-primary-750 mt-1 leading-relaxed">
            A água fornecida pela bomba comunitária possui custo rateado de energia elétrica. Defina se este sócio participa do rateio das despesas comuns ou possui isenção acordada.
          </p>

          <div className="mt-4 flex items-start gap-3">
            <input
              type="checkbox"
              id="isentoCheckbox"
              checked={isentoRateio}
              onChange={(e) => setIsentoRateio(e.target.checked)}
              className="w-5 h-5 rounded-xs border-zinc-300 text-primary-600 focus:ring-primary-500 focus:outline-hidden accent-primary-600 bg-white cursor-pointer mt-0.5"
            />
            <label htmlFor="isentoCheckbox" className="text-sm font-bold text-primary-900 select-none cursor-pointer">
              SÓCIO ISENTO DO RATEIO DA BOMBA DE ENERGIA?
              <span className="block text-xs font-normal text-zinc-500 mt-1 leading-normal">
                Ao marcar esta caixa, o sócio <strong>não</strong> será considerado nos próximos cálculos de divisão de conta de energia da bomba comunitária.
              </span>
            </label>
          </div>
        </div>

        {/* Section 5: Observações */}
        <div>
          <label className="block text-xs font-bold text-zinc-500 uppercase mb-1.5">Observações Internas (Ex: Atividades Produtivas)</label>
          <textarea
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Informe observações de apoio social, plantio realizado ou outros..."
            className="w-full bg-zinc-50 border border-zinc-300 rounded-xl p-3 text-sm text-zinc-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary-500 transition-colors min-h-20"
          />
        </div>

        {/* Submit Actions */}
        <div className="border-t border-zinc-200 pt-6 flex flex-col md:flex-row gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-sm font-bold transition-all text-center cursor-pointer"
          >
            Voltar sem Salvar
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Save className="w-4.5 h-4.5" /> Salvar Cadastro Sócio
          </button>
        </div>

      </form>
    </div>
  );
}
