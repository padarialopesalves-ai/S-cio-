import React, { useState } from 'react';
import { Socio } from '../types';
import { AvatarSocio } from './Carteirinha';
import { 
  Users, Search, UserPlus, Filter, Shield, MoreVertical, 
  Eye, CreditCard, Edit, Trash2, ArrowUpDown, ChevronRight, CheckCircle, AlertTriangle, XCircle 
} from 'lucide-react';

interface SocioListProps {
  socios: Socio[];
  onSelectSocio: (socio: Socio) => void;
  onSelectCarteirinha: (socio: Socio) => void;
  onEditSocio: (socio: Socio) => void;
  onAddNew: () => void;
  onDeleteSocio?: (id: string) => void;
  permissaoUsuario: 'Administrador' | 'Tesoureiro' | 'Secretário' | 'Consulta';
}

export default function SocioList({
  socios,
  onSelectSocio,
  onSelectCarteirinha,
  onEditSocio,
  onAddNew,
  onDeleteSocio,
  permissaoUsuario
}: SocioListProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Ativo' | 'Inadimplente' | 'Desligado'>('Todos');
  const [activeActionsMenu, setActiveActionsMenu] = useState<string | null>(null);

  // Filter members based on search text & state
  const filteredSocios = socios.filter(s => {
    const matchesSearch = 
      s.nomeCompleto.toLowerCase().includes(search.toLowerCase()) ||
      s.matricula.includes(search) ||
      s.cpf.includes(search);

    const matchesStatus = statusFilter === 'Todos' || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Small statistics overview for list header
  const totalAtivos = socios.filter(s => s.status === 'Ativo').length;
  const totalInadimplentes = socios.filter(s => s.status === 'Inadimplente').length;
  const totalDesligados = socios.filter(s => s.status === 'Desligado').length;

  const getStatusDot = (status: Socio['status']) => {
    switch (status) {
      case 'Ativo':
        return <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-bold ring-1 ring-emerald-600/10"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Ativo</span>;
      case 'Inadimplente':
        return <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full text-xs font-bold ring-1 ring-amber-600/10"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Inadimplente</span>;
      case 'Desligado':
        return <span className="inline-flex items-center gap-1 bg-zinc-50 text-zinc-600 px-2.5 py-0.5 rounded-full text-xs font-bold ring-1 ring-zinc-600/15"><span className="w-1.5 h-1.5 rounded-full bg-zinc-400" /> Desligado</span>;
    }
  };

  const toggleActions = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveActionsMenu(activeActionsMenu === id ? null : id);
  };

  // Close menus on click away
  React.useEffect(() => {
    const handleClose = () => setActiveActionsMenu(null);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      {/* Visual Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2 tracking-tight">
            <Users className="w-7 h-7 text-emerald-650 shrink-0" /> Lista de Sócios Cadastrados
          </h2>
          <p className="text-sm text-slate-500 mt-1">Gerencie a listagem, imprima carteirinhas e filtre os dados comunitários.</p>
        </div>

        {permissaoUsuario !== 'Consulta' && (
          <button
            onClick={onAddNew}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase px-4.5 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer tracking-wider"
          >
            <UserPlus className="w-4.5 h-4.5 text-emerald-400" /> Novo Sócio
          </button>
        )}
      </div>

      {/* Stats row - Bento style */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div 
          onClick={() => setStatusFilter('Ativo')}
          className={`bento-card cursor-pointer ${statusFilter === 'Ativo' ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'hover:border-slate-350'}`}
        >
          <span className="stat-label">Ativos</span>
          <span className="text-xl md:text-2xl font-extrabold text-emerald-700 font-display">{totalAtivos}</span>
        </div>
        <div 
          onClick={() => setStatusFilter('Inadimplente')}
          className={`bento-card cursor-pointer ${statusFilter === 'Inadimplente' ? 'border-rose-500 ring-2 ring-rose-500/10' : 'hover:border-slate-350'}`}
        >
          <span className="stat-label">Inadimplentes</span>
          <span className="text-xl md:text-2xl font-extrabold text-rose-600 font-display">{totalInadimplentes}</span>
        </div>
        <div 
          onClick={() => setStatusFilter('Todos')}
          className={`bento-card cursor-pointer ${statusFilter === 'Todos' ? 'border-slate-700 ring-2 ring-slate-750/10' : 'hover:border-slate-350'}`}
        >
          <span className="stat-label">Total Geral</span>
          <span className="text-xl md:text-2xl font-extrabold text-slate-900 font-display">{socios.length}</span>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="bg-white p-4.5 rounded-[1.25rem] border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row gap-4 items-center">
        
        {/* Text Search Input */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome, matrícula ou CPF..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-colors font-medium"
          />
        </div>

        {/* Filter Selection pill row */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          <span className="text-xs text-slate-400 self-center font-bold mr-1 flex items-center gap-1 shrink-0 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" /> Estado:
          </span>
          {(['Todos', 'Ativo', 'Inadimplente', 'Desligado'] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setStatusFilter(opt)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${statusFilter === opt ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
            >
              {opt}
            </button>
          ))}
        </div>

      </div>

      {/* Grid or tabular view */}
      <div className="bg-white rounded-[1.25rem] border border-slate-200 overflow-hidden shadow-xs">
        {filteredSocios.length === 0 ? (
          <div className="py-12 text-center text-slate-400 font-medium text-sm">
            Nenhum sócio encontrado para os filtros atuais.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                  <th className="py-4 px-4 font-bold">Matrícula</th>
                  <th className="py-4 px-4 font-bold">Sócio</th>
                  <th className="py-4 px-4 font-bold hidden sm:table-cell">CPF</th>
                  <th className="py-4 px-4 font-bold">Situação</th>
                  <th className="py-4 px-4 font-italic hidden md:table-cell">Região/Setor</th>
                  <th className="py-4 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredSocios.map((socio) => (
                  <tr 
                    key={socio.id}
                    onClick={() => onSelectSocio(socio)}
                    className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm cursor-pointer align-middle group"
                  >
                    {/* Matricula code */}
                    <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-750">
                      Nº {socio.matricula}
                    </td>

                    {/* Member details (avatar + name) */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <AvatarSocio socio={socio} sizeClasses="w-9 h-9 text-xs" />
                        <div className="flex flex-col min-w-0">
                          <span className="font-extrabold text-slate-800 group-hover:text-emerald-700 transition-colors leading-tight truncate max-w-[140px] sm:max-w-xs">
                            {socio.nomeCompleto}
                          </span>
                          <span className="text-[10px] text-slate-400 leading-normal font-medium">{socio.telefone}</span>
                        </div>
                      </div>
                    </td>

                    {/* CPF hidden on mobile */}
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 font-medium hidden sm:table-cell">
                      {socio.cpf}
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4">
                      {getStatusDot(socio.status)}
                    </td>

                    {/* Lando Location sector - hidden on tablet */}
                    <td className="py-3.5 px-4 text-xs text-slate-500 hidden md:table-cell truncate max-w-[120px] font-medium">
                      {socio.endereco.split(',')[1] || socio.endereco.split(' - ')[1] || socio.endereco}
                    </td>

                    {/* Actions dropdown button */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => toggleActions(socio.id, e)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        
                        {activeActionsMenu === socio.id && (
                          <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-55 text-xs text-slate-700 animate-in fade-in slide-in-from-top-1 duration-100 font-semibold">
                            <button
                              onClick={() => {
                                onSelectSocio(socio);
                                setActiveActionsMenu(null);
                              }}
                              className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                            >
                              <Eye className="w-4 h-4 text-slate-400 shrink-0" /> Ficha Cadastral
                            </button>
                            
                            {socio.status !== 'Desligado' && (
                              <button
                                onClick={() => {
                                  onSelectCarteirinha(socio);
                                  setActiveActionsMenu(null);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-zinc-50 flex items-center gap-2 cursor-pointer"
                              >
                                <CreditCard className="w-4 h-4 text-zinc-400 shrink-0" /> Carteirinha Digital
                              </button>
                            )}

                            {permissaoUsuario !== 'Consulta' && (
                              <>
                                <button
                                  onClick={() => {
                                    onEditSocio(socio);
                                    setActiveActionsMenu(null);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-zinc-50 flex items-center gap-2 cursor-pointer border-t border-zinc-100"
                                >
                                  <Edit className="w-4 h-4 text-zinc-400 shrink-0" /> Editar Dados
                                </button>
                                
                                {permissaoUsuario === 'Administrador' && onDeleteSocio && (
                                  <button
                                    onClick={() => {
                                      if (confirm(`Tem certeza que deseja excluir as informações de ${socio.nomeCompleto}? This cannot be undone.`)) {
                                        onDeleteSocio(socio.id);
                                      }
                                      setActiveActionsMenu(null);
                                    }}
                                    className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-700 border-t border-zinc-100 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-400 shrink-0" /> Excluir Registro
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
