'use client';

import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Download,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  Gauge,
  Globe2,
  GraduationCap,
  HelpCircle,
  Layers,
  Orbit,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  CapaRecord,
  CapaSource,
  CapaStatus,
  ControlledDocument,
  CustomerFeedbackRecord,
  DocumentCategory,
  EmployeeSkillRecord,
  InternalAuditRecord,
  IssueImpact,
  IssueType,
  ManagementReviewAgenda,
  PestelCategory,
  PestelIssue,
  QualityOKR,
  QualityPolicy,
  QualityRisk,
  RiskLevel,
  RootCause6M,
  StakeholderExpectation,
  TrainingProgram,
} from '../lib/ims-types';
import {
  INITIAL_CAPAS,
  INITIAL_CONTROLLED_DOCS,
  INITIAL_CUSTOMER_FEEDBACK,
  INITIAL_EMPLOYEE_SKILLS,
  INITIAL_INTERNAL_AUDITS,
  INITIAL_MANAGEMENT_REVIEWS,
  INITIAL_PESTEL_ISSUES,
  INITIAL_QUALITY_OKRS,
  INITIAL_QUALITY_POLICY,
  INITIAL_QUALITY_RISKS,
  INITIAL_STAKEHOLDERS,
  INITIAL_TRAININGS,
} from '../lib/ims-data';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  matchesPeriodFilter,
} from './PeriodFilterBar';

interface ImsModuleProps {
  onNotify?: (message: string) => void;
}

export default function ImsModule({ onNotify }: ImsModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<
    'ims-overview' | 'risk-okr' | 'capa' | 'audit-feedback' | 'edms' | 'skills-pestel'
  >('ims-overview');

  // Interactive States
  const [companyName, setCompanyName] = useState('PT Industri Rajang Cengkeh Prima');
  const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
  const [draftCompanyName, setDraftCompanyName] = useState('');

  const [capas, setCapas] = useState<CapaRecord[]>(INITIAL_CAPAS);
  const [risks, setRisks] = useState<QualityRisk[]>(INITIAL_QUALITY_RISKS);
  const [docs, setDocs] = useState<ControlledDocument[]>(INITIAL_CONTROLLED_DOCS);
  const [okrs, setOkrs] = useState<QualityOKR[]>(INITIAL_QUALITY_OKRS);
  const [feedbacks, setFeedbacks] = useState<CustomerFeedbackRecord[]>(INITIAL_CUSTOMER_FEEDBACK);
  const [audits, setAudits] = useState<InternalAuditRecord[]>(INITIAL_INTERNAL_AUDITS);
  const [skills, setSkills] = useState<EmployeeSkillRecord[]>(INITIAL_EMPLOYEE_SKILLS);
  const [pestel, setPestel] = useState<PestelIssue[]>(INITIAL_PESTEL_ISSUES);
  const [stakeholders, setStakeholders] = useState<StakeholderExpectation[]>(INITIAL_STAKEHOLDERS);

  // Filters
  const [capaFilter, setCapaFilter] = useState<string>('ALL');
  const [riskCategoryFilter, setRiskCategoryFilter] = useState<string>('ALL');
  const [docCategoryFilter, setDocCategoryFilter] = useState<string>('ALL');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Helper Risk Level
  const calcLevel = (score: number): RiskLevel =>
    score >= 20 ? 'Extreme' : score >= 10 ? 'High' : score >= 5 ? 'Medium' : 'Low';

  // ==========================================
  // MODAL & FORM STATES: CAPA
  // ==========================================
  const [isAddCapaModalOpen, setIsAddCapaModalOpen] = useState(false);
  const [editingCapa, setEditingCapa] = useState<CapaRecord | null>(null);
  const [selectedCapaDetail, setSelectedCapaDetail] = useState<CapaRecord | null>(null);

  const [newCapaTitle, setNewCapaTitle] = useState('');
  const [newCapaSource, setNewCapaSource] = useState<CapaSource>('Inspeksi QC Batch');
  const [newCapaDept, setNewCapaDept] = useState('Produksi & Maintenance');
  const [newCapaDetails, setNewCapaDetails] = useState('');
  const [newCapaImmediate, setNewCapaImmediate] = useState('');
  const [newCapaRootCause, setNewCapaRootCause] = useState<RootCause6M>('Machine (Mesin)');
  const [newCapa5Why, setNewCapa5Why] = useState('');
  const [newCapaCorrective, setNewCapaCorrective] = useState('');
  const [newCapaPreventive, setNewCapaPreventive] = useState('');
  const [newCapaAssignee, setNewCapaAssignee] = useState('Yusuf Alamsyah (Maintenance)');
  const [newCapaStatus, setNewCapaStatus] = useState<CapaStatus>('Open');
  const [newCapaTargetDate, setNewCapaTargetDate] = useState('');

  // ==========================================
  // MODAL & FORM STATES: RISK REGISTER
  // ==========================================
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [editingRisk, setEditingRisk] = useState<QualityRisk | null>(null);
  const [riskTitle, setRiskTitle] = useState('');
  const [riskCategory, setRiskCategory] = useState<QualityRisk['category']>('Kualitas Produk');
  const [riskDept, setRiskDept] = useState('Produksi');
  const [riskLikelihood, setRiskLikelihood] = useState(3);
  const [riskImpact, setRiskImpact] = useState(4);
  const [riskExistingControls, setRiskExistingControls] = useState('');
  const [riskActionPlan, setRiskActionPlan] = useState('');
  const [riskTargetResidual, setRiskTargetResidual] = useState(4);
  const [riskOwner, setRiskOwner] = useState('');
  const [riskStatus, setRiskStatus] = useState<QualityRisk['status']>('Open');

  // ==========================================
  // MODAL & FORM STATES: E-AUDIT
  // ==========================================
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [editingAudit, setEditingAudit] = useState<InternalAuditRecord | null>(null);
  const [auditNumber, setAuditNumber] = useState('');
  const [auditScope, setAuditScope] = useState('');
  const [auditDate, setAuditDate] = useState('');
  const [auditLeadAuditor, setAuditLeadAuditor] = useState('');
  const [auditDept, setAuditDept] = useState('');
  const [auditClauses, setAuditClauses] = useState('');
  const [auditMajor, setAuditMajor] = useState(0);
  const [auditMinor, setAuditMinor] = useState(0);
  const [auditOfi, setAuditOfi] = useState(0);
  const [auditStatus, setAuditStatus] = useState<InternalAuditRecord['status']>('Open');

  // ==========================================
  // MODAL & FORM STATES: CUSTOMER FEEDBACK
  // ==========================================
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState<CustomerFeedbackRecord | null>(null);
  const [fbClientName, setFbClientName] = useState('');
  const [fbDate, setFbDate] = useState('');
  const [fbAspect, setFbAspect] = useState<CustomerFeedbackRecord['aspectRated']>('Kualitas Rajangan Prima');
  const [fbRating, setFbRating] = useState(5);
  const [fbText, setFbText] = useState('');
  const [fbStatus, setFbStatus] = useState<CustomerFeedbackRecord['followUpStatus']>('Resolved');

  // ==========================================
  // MODAL & FORM STATES: EDMS
  // ==========================================
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ControlledDocument | null>(null);
  const [docNumber, setDocNumber] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('SOP');
  const [docVersion, setDocVersion] = useState('v1.0');
  const [docEffectiveDate, setDocEffectiveDate] = useState('');
  const [docReviewDate, setDocReviewDate] = useState('');
  const [docStatus, setDocStatus] = useState<ControlledDocument['status']>('Effective');
  const [docPreparedBy, setDocPreparedBy] = useState('');
  const [docApprovedBy, setDocApprovedBy] = useState('');
  const [docClauseRef, setDocClauseRef] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [docFileType, setDocFileType] = useState('');
  const [docFileSize, setDocFileSize] = useState<number | undefined>(undefined);
  const [docDownloadUrl, setDocDownloadUrl] = useState('');
  const [previewDoc, setPreviewDoc] = useState<ControlledDocument | null>(null);

  // ==========================================
  // MODAL & FORM STATES: SKILL MATRIX
  // ==========================================
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<EmployeeSkillRecord | null>(null);
  const [skName, setSkName] = useState('');
  const [skPosition, setSkPosition] = useState('');
  const [skDept, setSkDept] = useState('');
  const [skPct, setSkPct] = useState(85);
  const [skCerts, setSkCerts] = useState('');
  const [skItems, setSkItems] = useState<{ skillName: string; requiredLevel: number; actualLevel: number }[]>([
    { skillName: '', requiredLevel: 3, actualLevel: 3 },
  ]);

  // ==========================================
  // MODAL & FORM STATES: PESTEL
  // ==========================================
  const [isPestelModalOpen, setIsPestelModalOpen] = useState(false);
  const [editingPestel, setEditingPestel] = useState<PestelIssue | null>(null);
  const [pestelCategory, setPestelCategory] = useState<PestelCategory>('Ekonomi');
  const [pestelTitle, setPestelTitle] = useState('');
  const [pestelType, setPestelType] = useState<IssueType>('Risiko');
  const [pestelImpact, setPestelImpact] = useState<IssueImpact>('Sedang');
  const [pestelDesc, setPestelDesc] = useState('');
  const [pestelAction, setPestelAction] = useState('');
  const [pestelOwner, setPestelOwner] = useState('');

  // ==========================================
  // HANDLERS: COMPANY NAME
  // ==========================================
  const handleOpenEditCompany = () => {
    setDraftCompanyName(companyName);
    setIsEditCompanyOpen(true);
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCompanyName.trim()) return;
    setCompanyName(draftCompanyName.trim());
    setIsEditCompanyOpen(false);
    if (onNotify) onNotify(`Nama perusahaan berhasil diperbarui menjadi "${draftCompanyName.trim()}".`);
  };

  // ==========================================
  // HANDLERS: CAPA
  // ==========================================
  const openAddCapaModal = () => {
    setEditingCapa(null);
    setNewCapaTitle('');
    setNewCapaSource('Inspeksi QC Batch');
    setNewCapaDept('Produksi & Maintenance');
    setNewCapaDetails('');
    setNewCapaImmediate('');
    setNewCapaRootCause('Machine (Mesin)');
    setNewCapa5Why('');
    setNewCapaCorrective('');
    setNewCapaPreventive('');
    setNewCapaAssignee('Yusuf Alamsyah (Maintenance)');
    setNewCapaStatus('Open');
    setNewCapaTargetDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setIsAddCapaModalOpen(true);
  };

  const openEditCapaModal = (c: CapaRecord) => {
    setEditingCapa(c);
    setNewCapaTitle(c.issueTitle);
    setNewCapaSource(c.source);
    setNewCapaDept(c.department);
    setNewCapaDetails(c.nonconformanceDetails);
    setNewCapaImmediate(c.immediateCorrection);
    setNewCapaRootCause(c.rootCauseCategory);
    setNewCapa5Why(c.rootCauseAnalysis);
    setNewCapaCorrective(c.correctiveAction);
    setNewCapaPreventive(c.preventiveAction);
    setNewCapaAssignee(c.assignedTo);
    setNewCapaStatus(c.status);
    setNewCapaTargetDate(c.targetDate);
    setIsAddCapaModalOpen(true);
  };

  const handleCreateCapaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCapaTitle.trim() || !newCapaDetails.trim()) {
      alert('Mohon isi judul dan detail ketidaksesuaian!');
      return;
    }

    if (editingCapa) {
      const updated: CapaRecord = {
        ...editingCapa,
        source: newCapaSource,
        issueTitle: newCapaTitle.trim(),
        department: newCapaDept.trim() || editingCapa.department,
        nonconformanceDetails: newCapaDetails.trim(),
        immediateCorrection: newCapaImmediate.trim() || editingCapa.immediateCorrection,
        rootCauseCategory: newCapaRootCause,
        rootCauseAnalysis: newCapa5Why.trim() || editingCapa.rootCauseAnalysis,
        correctiveAction: newCapaCorrective.trim() || editingCapa.correctiveAction,
        preventiveAction: newCapaPreventive.trim() || editingCapa.preventiveAction,
        assignedTo: newCapaAssignee.trim() || editingCapa.assignedTo,
        targetDate: newCapaTargetDate || editingCapa.targetDate,
        status: newCapaStatus,
        effectivenessVerified: newCapaStatus === 'Closed' ? true : editingCapa.effectivenessVerified,
        completionDate:
          newCapaStatus === 'Closed'
            ? editingCapa.completionDate || new Date().toISOString().slice(0, 10)
            : editingCapa.completionDate,
      };
      setCapas((prev) => prev.map((item) => (item.id === editingCapa.id ? updated : item)));
      setIsAddCapaModalOpen(false);
      setEditingCapa(null);
      if (onNotify) onNotify(`Tiket ${updated.capaNumber} berhasil diperbarui.`);
      return;
    }

    const newId = `CAPA-2026-${String(capas.length + 1).padStart(3, '0')}`;
    const newRecord: CapaRecord = {
      id: newId,
      capaNumber: `CAPA-${new Date().toISOString().slice(0, 7)}-${String(capas.length + 1).padStart(2, '0')}`,
      source: newCapaSource,
      issueTitle: newCapaTitle.trim(),
      department: newCapaDept,
      nonconformanceDetails: newCapaDetails.trim(),
      immediateCorrection: newCapaImmediate.trim() || 'Tindakan penahanan sementara produk.',
      rootCauseCategory: newCapaRootCause,
      rootCauseAnalysis: newCapa5Why.trim() || 'Analisis 5-Why dalam proses verifikasi tim teknis.',
      correctiveAction: newCapaCorrective.trim() || 'Perbaikan segera pada akar masalah.',
      preventiveAction: newCapaPreventive.trim() || 'Pembaruan instruksi kerja dan pengawasan berkala.',
      assignedTo: newCapaAssignee,
      targetDate: newCapaTargetDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      status: newCapaStatus,
      effectivenessVerified: newCapaStatus === 'Closed',
    };

    setCapas((prev) => [newRecord, ...prev]);
    setIsAddCapaModalOpen(false);

    if (onNotify) {
      onNotify(`Tiket ${newRecord.capaNumber} berhasil diterbitkan dan masuk ke alur investigasi CAPA.`);
    }
  };

  const handleDeleteCapa = (capaId: string) => {
    setCapas((prev) => prev.filter((c) => c.id !== capaId));
    if (onNotify) onNotify('Tiket CAPA berhasil dihapus.');
  };

  const handleCloseCapa = (capaId: string) => {
    setCapas((prev) =>
      prev.map((c) =>
        c.id === capaId
          ? {
              ...c,
              status: 'Closed',
              completionDate: new Date().toISOString().slice(0, 10),
              effectivenessVerified: true,
              verifiedBy: 'Ratna Kusuma, S.Si. (QC Lead Auditor)',
            }
          : c
      )
    );
    setSelectedCapaDetail(null);
  };

  // ==========================================
  // HANDLERS: RISK REGISTER
  // ==========================================
  const openAddRiskModal = () => {
    setEditingRisk(null);
    setRiskTitle('');
    setRiskCategory('Kualitas Produk');
    setRiskDept('Produksi');
    setRiskLikelihood(3);
    setRiskImpact(4);
    setRiskExistingControls('');
    setRiskActionPlan('');
    setRiskTargetResidual(4);
    setRiskOwner('Supervisor QC');
    setRiskStatus('Open');
    setIsRiskModalOpen(true);
  };

  const openEditRiskModal = (r: QualityRisk) => {
    setEditingRisk(r);
    setRiskTitle(r.title);
    setRiskCategory(r.category);
    setRiskDept(r.department);
    setRiskLikelihood(r.likelihood);
    setRiskImpact(r.impact);
    setRiskExistingControls(r.existingControls);
    setRiskActionPlan(r.actionPlan);
    setRiskTargetResidual(r.targetResidualScore);
    setRiskOwner(r.owner);
    setRiskStatus(r.status);
    setIsRiskModalOpen(true);
  };

  const handleSaveRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riskTitle.trim() || !riskActionPlan.trim()) return;
    const score = riskLikelihood * riskImpact;
    const level = calcLevel(score);
    const residualLevel = calcLevel(riskTargetResidual);

    if (editingRisk) {
      const updated: QualityRisk = {
        ...editingRisk,
        title: riskTitle.trim(),
        category: riskCategory,
        department: riskDept.trim(),
        likelihood: riskLikelihood,
        impact: riskImpact,
        riskScore: score,
        level,
        existingControls: riskExistingControls.trim(),
        actionPlan: riskActionPlan.trim(),
        targetResidualScore: riskTargetResidual,
        residualLevel,
        owner: riskOwner.trim(),
        status: riskStatus,
      };
      setRisks((prev) => prev.map((r) => (r.id === editingRisk.id ? updated : r)));
      if (onNotify) onNotify(`Risiko ${updated.code} berhasil diperbarui.`);
    } else {
      const newRisk: QualityRisk = {
        id: `RSK-${Date.now()}`,
        code: `RSK-2026-${String(risks.length + 1).padStart(2, '0')}`,
        title: riskTitle.trim(),
        category: riskCategory,
        department: riskDept.trim(),
        likelihood: riskLikelihood,
        impact: riskImpact,
        riskScore: score,
        level,
        existingControls: riskExistingControls.trim() || 'Kontrol SOP standar berlaku.',
        actionPlan: riskActionPlan.trim(),
        targetResidualScore: riskTargetResidual,
        residualLevel,
        owner: riskOwner.trim() || 'Manajer Mutu',
        status: riskStatus,
      };
      setRisks((prev) => [newRisk, ...prev]);
      if (onNotify) onNotify(`Risiko baru ${newRisk.code} ditambahkan ke Risk Register.`);
    }
    setIsRiskModalOpen(false);
    setEditingRisk(null);
  };

  const handleDeleteRisk = (id: string) => {
    setRisks((prev) => prev.filter((r) => r.id !== id));
    if (onNotify) onNotify('Item Risk Register dihapus.');
  };

  // ==========================================
  // HANDLERS: E-AUDIT
  // ==========================================
  const openAddAuditModal = () => {
    setEditingAudit(null);
    setAuditNumber(`AUD-INT-${new Date().getFullYear()}-${String(audits.length + 1).padStart(2, '0')}`);
    setAuditScope('');
    setAuditDate(new Date().toISOString().slice(0, 10));
    setAuditLeadAuditor('Ratna Kusuma, S.Si.');
    setAuditDept('Produksi & QC');
    setAuditClauses('Klausul 7.1, 8.5, 9.1');
    setAuditMajor(0);
    setAuditMinor(0);
    setAuditOfi(1);
    setAuditStatus('Open');
    setIsAuditModalOpen(true);
  };

  const openEditAuditModal = (a: InternalAuditRecord) => {
    setEditingAudit(a);
    setAuditNumber(a.auditNumber);
    setAuditScope(a.scope);
    setAuditDate(a.auditDate);
    setAuditLeadAuditor(a.leadAuditor);
    setAuditDept(a.auditedDepartment);
    setAuditClauses(a.clausesCovered.join(', '));
    setAuditMajor(a.findingsCount.major);
    setAuditMinor(a.findingsCount.minor);
    setAuditOfi(a.findingsCount.ofi);
    setAuditStatus(a.status);
    setIsAuditModalOpen(true);
  };

  const handleSaveAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditScope.trim() || !auditNumber.trim()) return;
    const clausesArr = auditClauses
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingAudit) {
      const updated: InternalAuditRecord = {
        ...editingAudit,
        auditNumber: auditNumber.trim(),
        scope: auditScope.trim(),
        auditDate,
        leadAuditor: auditLeadAuditor.trim(),
        auditedDepartment: auditDept.trim(),
        clausesCovered: clausesArr,
        findingsCount: { major: auditMajor, minor: auditMinor, ofi: auditOfi },
        status: auditStatus,
      };
      setAudits((prev) => prev.map((a) => (a.id === editingAudit.id ? updated : a)));
      if (onNotify) onNotify(`Catatan audit ${updated.auditNumber} diperbarui.`);
    } else {
      const newAudit: InternalAuditRecord = {
        id: `AUD-${Date.now()}`,
        auditNumber: auditNumber.trim(),
        scope: auditScope.trim(),
        auditDate,
        leadAuditor: auditLeadAuditor.trim(),
        auditedDepartment: auditDept.trim(),
        clausesCovered: clausesArr.length ? clausesArr : ['Klausul 9.2'],
        findingsCount: { major: auditMajor, minor: auditMinor, ofi: auditOfi },
        status: auditStatus,
      };
      setAudits((prev) => [newAudit, ...prev]);
      if (onNotify) onNotify(`Audit internal ${newAudit.auditNumber} berhasil dicatat.`);
    }
    setIsAuditModalOpen(false);
    setEditingAudit(null);
  };

  const handleDeleteAudit = (id: string) => {
    setAudits((prev) => prev.filter((a) => a.id !== id));
    if (onNotify) onNotify('Catatan audit internal dihapus.');
  };

  // ==========================================
  // HANDLERS: CUSTOMER FEEDBACK (CSAT)
  // ==========================================
  const openAddFeedbackModal = () => {
    setEditingFeedback(null);
    setFbClientName('');
    setFbDate(new Date().toISOString().slice(0, 10));
    setFbAspect('Kualitas Rajangan Prima');
    setFbRating(5);
    setFbText('');
    setFbStatus('Resolved');
    setIsFeedbackModalOpen(true);
  };

  const openEditFeedbackModal = (f: CustomerFeedbackRecord) => {
    setEditingFeedback(f);
    setFbClientName(f.clientName);
    setFbDate(f.date);
    setFbAspect(f.aspectRated);
    setFbRating(f.rating);
    setFbText(f.feedbackText);
    setFbStatus(f.followUpStatus);
    setIsFeedbackModalOpen(true);
  };

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbClientName.trim() || !fbText.trim()) return;
    if (editingFeedback) {
      const updated: CustomerFeedbackRecord = {
        ...editingFeedback,
        clientName: fbClientName.trim(),
        date: fbDate,
        aspectRated: fbAspect,
        rating: fbRating,
        feedbackText: fbText.trim(),
        followUpStatus: fbStatus,
      };
      setFeedbacks((prev) => prev.map((f) => (f.id === editingFeedback.id ? updated : f)));
      if (onNotify) onNotify(`Feedback pelanggan ${updated.clientName} diperbarui.`);
    } else {
      const newFb: CustomerFeedbackRecord = {
        id: `FB-${Date.now()}`,
        clientName: fbClientName.trim(),
        date: fbDate,
        aspectRated: fbAspect,
        rating: fbRating,
        feedbackText: fbText.trim(),
        followUpStatus: fbStatus,
      };
      setFeedbacks((prev) => [newFb, ...prev]);
      if (onNotify) onNotify(`Feedback baru dari ${newFb.clientName} ditambahkan.`);
    }
    setIsFeedbackModalOpen(false);
    setEditingFeedback(null);
  };

  const handleDeleteFeedback = (id: string) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    if (onNotify) onNotify('Feedback pelanggan dihapus.');
  };

  // ==========================================
  // HANDLERS: EDMS
  // ==========================================
  const openAddDocModal = () => {
    setEditingDoc(null);
    setDocNumber(`SOP-IMS-${String(docs.length + 1).padStart(3, '0')}`);
    setDocTitle('');
    setDocCategory('SOP');
    setDocVersion('v1.0');
    setDocEffectiveDate(new Date().toISOString().slice(0, 10));
    setDocReviewDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setDocStatus('Effective');
    setDocPreparedBy('Tim QA/QC');
    setDocApprovedBy('Direktur Operasional');
    setDocClauseRef('Klausul 7.5');
    setDocFileName('');
    setDocFileType('');
    setDocFileSize(undefined);
    setDocDownloadUrl('');
    setIsDocModalOpen(true);
  };

  const openEditDocModal = (d: ControlledDocument) => {
    setEditingDoc(d);
    setDocNumber(d.docNumber);
    setDocTitle(d.title);
    setDocCategory(d.category);
    setDocVersion(d.version);
    setDocEffectiveDate(d.effectiveDate);
    setDocReviewDate(d.reviewDate);
    setDocStatus(d.status);
    setDocPreparedBy(d.preparedBy);
    setDocApprovedBy(d.approvedBy);
    setDocClauseRef(d.clauseRef);
    setDocFileName(d.fileName || '');
    setDocFileType(d.fileType || '');
    setDocFileSize(d.fileSize);
    setDocDownloadUrl(d.downloadUrl || '');
    setIsDocModalOpen(true);
  };

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['pdf', 'doc', 'docx'].includes(ext)) {
      alert('Format file tidak didukung. Mohon pilih file PDF (.pdf) atau Word (.doc / .docx).');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    setDocFileName(file.name);
    setDocFileType(file.type || (ext === 'pdf' ? 'application/pdf' : 'application/msword'));
    setDocFileSize(file.size);
    setDocDownloadUrl(blobUrl);
  };

  const handleDownloadDoc = (d: ControlledDocument) => {
    if (d.downloadUrl) {
      const a = document.createElement('a');
      a.href = d.downloadUrl;
      a.download = d.fileName || `${d.docNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (onNotify) onNotify(`Mengunduh dokumen ${d.fileName || d.docNumber}...`);
      return;
    }

    const summaryText = [
      `DOKUMEN TERKENDALI - ${companyName}`,
      `==================================================`,
      `No. Dokumen    : ${d.docNumber}`,
      `Judul          : ${d.title}`,
      `Kategori       : ${d.category}`,
      `Versi          : ${d.version}`,
      `Status         : ${d.status}`,
      `Referensi      : ${d.clauseRef}`,
      `Tanggal Berlaku: ${d.effectiveDate}`,
      `Tanggal Review : ${d.reviewDate}`,
      `Disusun Oleh   : ${d.preparedBy}`,
      `Disetujui Oleh : ${d.approvedBy}`,
      `==================================================`,
      `Catatan: Unggah file PDF/Word asli melalui tombol Edit untuk melampirkan dokumen penuh.`,
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${d.docNumber}_${d.version}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onNotify) onNotify(`Ringkasan dokumen ${d.docNumber} diunduh.`);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber.trim() || !docTitle.trim()) return;
    if (editingDoc) {
      const updated: ControlledDocument = {
        ...editingDoc,
        docNumber: docNumber.trim(),
        title: docTitle.trim(),
        category: docCategory,
        version: docVersion.trim(),
        effectiveDate: docEffectiveDate,
        reviewDate: docReviewDate,
        status: docStatus,
        preparedBy: docPreparedBy.trim(),
        approvedBy: docApprovedBy.trim(),
        clauseRef: docClauseRef.trim(),
        fileName: docFileName || undefined,
        fileType: docFileType || undefined,
        fileSize: docFileSize,
        downloadUrl: docDownloadUrl || undefined,
      };
      setDocs((prev) => prev.map((d) => (d.id === editingDoc.id ? updated : d)));
      if (onNotify) onNotify(`Dokumen ${updated.docNumber} diperbarui.`);
    } else {
      const newDoc: ControlledDocument = {
        id: `DOC-${Date.now()}`,
        docNumber: docNumber.trim(),
        title: docTitle.trim(),
        category: docCategory,
        version: docVersion.trim(),
        effectiveDate: docEffectiveDate,
        reviewDate: docReviewDate,
        status: docStatus,
        preparedBy: docPreparedBy.trim() || 'Tim QA/QC',
        approvedBy: docApprovedBy.trim() || 'Direktur Utama',
        clauseRef: docClauseRef.trim() || 'Klausul 7.5',
        fileName: docFileName || undefined,
        fileType: docFileType || undefined,
        fileSize: docFileSize,
        downloadUrl: docDownloadUrl || undefined,
      };
      setDocs((prev) => [newDoc, ...prev]);
      if (onNotify) onNotify(`Dokumen terkendali ${newDoc.docNumber} ditambahkan.`);
    }
    setIsDocModalOpen(false);
    setEditingDoc(null);
  };

  const handleDeleteDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    if (onNotify) onNotify('Dokumen EDMS dihapus.');
  };

  // ==========================================
  // HANDLERS: SKILL MATRIX
  // ==========================================
  const openAddSkillModal = () => {
    setEditingSkill(null);
    setSkName('');
    setSkPosition('');
    setSkDept('Produksi');
    setSkPct(85);
    setSkCerts('');
    setSkItems([{ skillName: 'Pengoperasian Mesin Rajang', requiredLevel: 4, actualLevel: 3 }]);
    setIsSkillModalOpen(true);
  };

  const openEditSkillModal = (s: EmployeeSkillRecord) => {
    setEditingSkill(s);
    setSkName(s.name);
    setSkPosition(s.position);
    setSkDept(s.department);
    setSkPct(s.overallCompetencyPct);
    setSkCerts(s.certifications.join('\n'));
    setSkItems(
      s.skills.length > 0
        ? s.skills.map((sk) => ({
            skillName: sk.skillName,
            requiredLevel: sk.requiredLevel,
            actualLevel: sk.actualLevel,
          }))
        : [{ skillName: '', requiredLevel: 3, actualLevel: 3 }]
    );
    setIsSkillModalOpen(true);
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skName.trim() || !skPosition.trim()) return;
    const formattedSkills = skItems
      .filter((item) => item.skillName.trim())
      .map((item) => ({
        skillName: item.skillName.trim(),
        requiredLevel: item.requiredLevel,
        actualLevel: item.actualLevel,
        gap: item.requiredLevel - item.actualLevel,
      }));
    const certsArr = skCerts
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    if (editingSkill) {
      const updated: EmployeeSkillRecord = {
        ...editingSkill,
        name: skName.trim(),
        position: skPosition.trim(),
        department: skDept.trim(),
        overallCompetencyPct: skPct,
        skills: formattedSkills,
        certifications: certsArr,
      };
      setSkills((prev) => prev.map((s) => (s.employeeId === editingSkill.employeeId ? updated : s)));
      if (onNotify) onNotify(`Kompetensi ${updated.name} diperbarui.`);
    } else {
      const newEmp: EmployeeSkillRecord = {
        employeeId: `EMP-${Date.now()}`,
        name: skName.trim(),
        position: skPosition.trim(),
        department: skDept.trim(),
        overallCompetencyPct: skPct,
        skills: formattedSkills,
        certifications: certsArr,
      };
      setSkills((prev) => [newEmp, ...prev]);
      if (onNotify) onNotify(`Karyawan ${newEmp.name} ditambahkan ke Skill Matrix.`);
    }
    setIsSkillModalOpen(false);
    setEditingSkill(null);
  };

  const handleDeleteSkill = (employeeId: string) => {
    setSkills((prev) => prev.filter((s) => s.employeeId !== employeeId));
    if (onNotify) onNotify('Data karyawan dihapus dari Skill Matrix.');
  };

  // ==========================================
  // HANDLERS: PESTEL
  // ==========================================
  const openAddPestelModal = () => {
    setEditingPestel(null);
    setPestelCategory('Ekonomi');
    setPestelTitle('');
    setPestelType('Risiko');
    setPestelImpact('Sedang');
    setPestelDesc('');
    setPestelAction('');
    setPestelOwner('Direksi / Manajer Mutu');
    setIsPestelModalOpen(true);
  };

  const openEditPestelModal = (p: PestelIssue) => {
    setEditingPestel(p);
    setPestelCategory(p.category);
    setPestelTitle(p.title);
    setPestelType(p.type);
    setPestelImpact(p.impact);
    setPestelDesc(p.description);
    setPestelAction(p.strategicAction);
    setPestelOwner(p.owner);
    setIsPestelModalOpen(true);
  };

  const handleSavePestel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pestelTitle.trim() || !pestelDesc.trim()) return;
    if (editingPestel) {
      const updated: PestelIssue = {
        ...editingPestel,
        category: pestelCategory,
        title: pestelTitle.trim(),
        type: pestelType,
        impact: pestelImpact,
        description: pestelDesc.trim(),
        strategicAction: pestelAction.trim(),
        owner: pestelOwner.trim(),
      };
      setPestel((prev) => prev.map((p) => (p.id === editingPestel.id ? updated : p)));
      if (onNotify) onNotify(`Isu PESTEL "${updated.title}" diperbarui.`);
    } else {
      const newPestel: PestelIssue = {
        id: `PST-${Date.now()}`,
        category: pestelCategory,
        title: pestelTitle.trim(),
        type: pestelType,
        impact: pestelImpact,
        description: pestelDesc.trim(),
        strategicAction: pestelAction.trim() || 'Pemantauan berkala dan mitigasi.',
        affectedClauses: ['Klausul 4.1'],
        owner: pestelOwner.trim() || 'Manajemen',
      };
      setPestel((prev) => [newPestel, ...prev]);
      if (onNotify) onNotify(`Isu PESTEL baru "${newPestel.title}" ditambahkan.`);
    }
    setIsPestelModalOpen(false);
    setEditingPestel(null);
  };

  const handleDeletePestel = (id: string) => {
    setPestel((prev) => prev.filter((p) => p.id !== id));
    if (onNotify) onNotify('Isu PESTEL dihapus.');
  };

  // Metrics
  const openCapas = capas.filter((c) => c.status !== 'Closed').length;
  const closedCapas = capas.filter((c) => c.status === 'Closed').length;
  const highRisks = risks.filter((r) => r.level === 'High' || r.level === 'Extreme').length;
  const avgCsat =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(2)
      : '0.00';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                <Orbit className="h-3.5 w-3.5 text-blue-400" />
                ISO 9001:2026 Digital Quality Management System (IMS 360°)
              </span>
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                Klausul 4 s/d 10 Terintegrasi
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Sistem Manajemen Mutu Terintegrasi Pabrik Cengkeh
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Building2 className="h-4 w-4 text-blue-300" />
              <span className="text-sm font-bold text-blue-200">{companyName}</span>
              <button
                onClick={handleOpenEditCompany}
                title="Edit Nama Perusahaan"
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-blue-200 hover:text-white transition"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-2xl">
              Integrasi siklus PDCA penuh: Analisis PESTEL &amp; Stakeholder, Kebijakan Mutu Digital, Manajemen Risiko
              5x5, E-Document SOP, E-Audit Internal, dan CAPA 6M terhubung mesin &amp; QC laboratorium.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              onClick={openAddCapaModal}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-md active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>+ Buat Tiket CAPA</span>
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-4 py-2.5 rounded-xl transition border border-slate-700 active:scale-95"
            >
              <Download className="h-4 w-4" />
              <span>Cetak Paket Mutu (PDF)</span>
            </button>
          </div>
        </div>

        {/* 4 Executive Quality KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6">
          <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 block mb-1">Health Score Sistem Mutu</span>
            <div className="text-xl sm:text-2xl font-bold text-emerald-400">94.2%</div>
            <span className="text-[10px] text-emerald-300 mt-1 block">Grade A - Sangat Patuh</span>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 block mb-1">Rendemen Prima Rata-rata</span>
            <div className="text-xl sm:text-2xl font-bold text-white">90.5%</div>
            <span className="text-[10px] text-blue-300 mt-1 block">Melampaui Target 90.0%</span>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 block mb-1">Indeks Kepuasan Klien (CSAT)</span>
            <div className="text-xl sm:text-2xl font-bold text-amber-400">{avgCsat} / 5.0</div>
            <span className="text-[10px] text-slate-300 mt-1 block">Gudang Garam, Sampoerna, Djarum</span>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 block mb-1">Status Tiket CAPA 6M</span>
            <div className="text-xl sm:text-2xl font-bold text-cyan-400">
              {closedCapas} / {capas.length} Selesai
            </div>
            <span className="text-[10px] text-slate-300 mt-1 block">{openCapas} Dalam Tindakan</span>
          </div>
        </div>
      </div>

      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        label="Periode Data Mutu (CAPA, Audit, Feedback & Dokumen)"
      />

      {/* Navigation Sub-Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs">
        <button
          onClick={() => setActiveSubTab('ims-overview')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'ims-overview'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Orbit className="h-4 w-4" />
          <span>IMS 360° Hub &amp; Klausul ISO</span>
        </button>

        <button
          onClick={() => setActiveSubTab('risk-okr')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'risk-okr'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Risk Register 5x5 &amp; OKR (Klausul 6)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('capa')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'capa'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Wrench className="h-4 w-4" />
          <span>CAPA Digital &amp; Analisis 6M (Klausul 10.2)</span>
          {openCapas > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {openCapas}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('audit-feedback')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'audit-feedback'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>E-Audit &amp; Kepuasan Pelanggan (Klausul 9)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('edms')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'edms'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderOpen className="h-4 w-4" />
          <span>E-Document SOP (Klausul 7.5)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('skills-pestel')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'skills-pestel'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Skill Matrix &amp; PESTEL (Klausul 4 &amp; 7)</span>
        </button>
      </div>

      {/* SUB-TAB 1: IMS 360° OVERVIEW & KEPATUHAN KLAUSUL */}
      {activeSubTab === 'ims-overview' && (
        <div className="space-y-6">
          {/* PDCA 4 Pillars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md">PLAN (Perencanaan)</span>
                <span className="text-slate-400 font-mono text-[11px]">Klausul 4, 5, 6</span>
              </div>
              <div className="text-xl font-bold text-slate-900">96.0% Patuh</div>
              <p className="text-xs text-slate-500">
                PESTEL terpetakan, Kebijakan Mutu disahkan Direksi, 5 Risiko di-mitigasi dengan residual rendah.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">DO (Pelaksanaan)</span>
                <span className="text-slate-400 font-mono text-[11px]">Klausul 7, 8</span>
              </div>
              <div className="text-xl font-bold text-slate-900">94.5% Patuh</div>
              <p className="text-xs text-slate-500">
                Skill Matrix operator mesin 92% kompeten, 5 SOP/IK terkendali aktif, kontrol produksi batch presisi.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md">CHECK (Pemeriksaan)</span>
                <span className="text-slate-400 font-mono text-[11px]">Klausul 9</span>
              </div>
              <div className="text-xl font-bold text-slate-900">95.0% Patuh</div>
              <p className="text-xs text-slate-500">
                Audit internal semester 1 tuntas, skor kepuasan pabrikan rokok 4.85/5.0, inspeksi rendemen lolos standar.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-md">ACT (Peningkatan)</span>
                <span className="text-slate-400 font-mono text-[11px]">Klausul 10</span>
              </div>
              <div className="text-xl font-bold text-slate-900">91.5% Patuh</div>
              <p className="text-xs text-slate-500">
                CAPA 6M aktif menyelesaikan isu debu siklon dan getaran bearing mesin, zero keterlambatan overdue.
              </p>
            </div>
          </div>

          {/* Matrix Klausul ISO 9001:2026 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Status Kepatuhan Klausul ISO 9001:2026</h3>
                <p className="text-xs text-slate-500">Pemetaan bukti digital dan integrasi operasional pabrik perajangan cengkeh</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Status: Audit Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 4: Konteks &amp; Stakeholder</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  PESTEL 6 dimensi agribisnis dan ekspektasi pabrikan kretek terpetakan lengkap.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: Portal Stakeholder &amp; PESTEL
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 5: Kepemimpinan &amp; Kebijakan</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  Kebijakan Mutu disahkan Direksi; Tinjauan Manajemen berkala dipimpin Direktur Utama.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: E-Policy &amp; Risalah RTM
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 6: Risiko &amp; Sasaran Mutu</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  Risk Register 5x5 terhubung delay mesin; OKR rendemen cengkeh &ge; 90% tercapai.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: Heatmap 5x5 &amp; Dashboard OKR
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 7: Kompetensi &amp; E-Doc</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  Skill matrix operator mesin &amp; analis lab QC; EDMS SOP terkendali versi v4.0.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: Skill Matrix &amp; E-Document SOP
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 8: Operasional &amp; Kontrol Mutu</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  QC per batch rendemen prima &ge; 88%, debu &le; 6.5%, kadar air 12%, Surat Jalan terbit otomatis.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: Modul Produksi &amp; Surat Jalan
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-900">Klausul 9 &amp; 10: Audit &amp; CAPA 6M</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-600">
                  Audit internal terlaksana; seluruh temuan dianalisis metode 6M &amp; 5-Why dengan verifikasi efektivitas.
                </p>
                <div className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                  Bukti: Laporan Audit &amp; Tiket CAPA
                </div>
              </div>
            </div>
          </div>

          {/* Kebijakan Mutu Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/60 pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-700" />
                <h3 className="text-sm font-bold text-blue-950">Kebijakan Mutu Digital {companyName}</h3>
              </div>
              <span className="text-[11px] font-semibold text-blue-800">
                Disahkan oleh: {INITIAL_QUALITY_POLICY.approvedBy}
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed italic bg-white/70 p-4 rounded-xl border border-blue-100">
              &ldquo;{INITIAL_QUALITY_POLICY.policyStatement}&rdquo;
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {INITIAL_QUALITY_POLICY.coreCommitments.map((c, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-blue-100 shadow-2xs">
                  <span className="text-[10px] font-bold text-blue-600 block">{c.clause}</span>
                  <span className="font-bold text-slate-900 block mt-0.5">{c.title}</span>
                  <span className="text-slate-600 text-[11px] block mt-1">{c.target}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: RISK REGISTER 5X5 & OKR */}
      {activeSubTab === 'risk-okr' && (
        <div className="space-y-6">
          {/* OKR Sasaran Mutu Pabrik */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Objectives &amp; Key Results (OKR) Sasaran Mutu Pabrik</h3>
                <p className="text-xs text-slate-500">Target terukur pemenuhan klausul 6.2 ISO 9001:2026 triwulan berjalan</p>
              </div>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                Q4 2026
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {okrs.map((okr) => (
                <div key={okr.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-blue-700">{okr.code}</span>
                    <span className="text-slate-500 text-[11px]">{okr.clauseRef}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs leading-snug">{okr.objective}</h4>

                  <div className="space-y-2 pt-2 border-t border-slate-200/60">
                    {okr.keyResults.map((kr, idx) => (
                      <div key={idx} className="text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-600">{kr.metric}</span>
                          <span className="font-bold text-slate-900">
                            {kr.current} / {kr.target} {kr.unit}
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              kr.status === 'Achieved' ? 'bg-emerald-500' : 'bg-blue-500'
                            }`}
                            style={{
                              width: `${Math.min(100, (kr.current / (kr.target || 1)) * 100)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400">Pencapaian OKR:</span>
                    <span className="font-bold text-emerald-600">{okr.progressPct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Risk Register Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Risk Register Mutu &amp; Matriks Residual Risk 5x5</h3>
                <p className="text-xs text-slate-500">Evaluasi kemungkinan (Likelihood) x dampak (Impact) serta efektivitas mitigasi</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={riskCategoryFilter}
                  onChange={(e) => setRiskCategoryFilter(e.target.value)}
                  className="py-1.5 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Semua Kategori Risiko</option>
                  <option value="Kualitas Produk">Kualitas Produk</option>
                  <option value="Operasional Mesin">Operasional Mesin</option>
                  <option value="Rantai Pasok">Rantai Pasok</option>
                  <option value="K3 & Lingkungan">K3 &amp; Lingkungan</option>
                  <option value="Kepatuhan Regulasi">Kepatuhan Regulasi</option>
                </select>
                <button
                  onClick={openAddRiskModal}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Risiko</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Kode &amp; Risiko Mutu</th>
                    <th className="p-3">Departemen</th>
                    <th className="p-3 text-center">L x I (Skor Awal)</th>
                    <th className="p-3">Rencana Pengendalian &amp; Mitigasi</th>
                    <th className="p-3 text-center">Residual Level</th>
                    <th className="p-3">Penanggung Jawab</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {risks
                    .filter((r) => riskCategoryFilter === 'ALL' || r.category === riskCategoryFilter)
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60 transition">
                        <td className="p-3">
                          <span className="font-mono font-bold text-blue-700 block">{r.code}</span>
                          <span className="font-semibold text-slate-900 block mt-0.5">{r.title}</span>
                          <span className="text-[10px] text-slate-400">{r.category}</span>
                        </td>
                        <td className="p-3 text-slate-600">{r.department}</td>
                        <td className="p-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              r.level === 'High' || r.level === 'Extreme'
                                ? 'bg-rose-100 text-rose-800'
                                : r.level === 'Medium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {r.likelihood} x {r.impact} = {r.riskScore} ({r.level})
                          </span>
                        </td>
                        <td className="p-3 text-slate-700 max-w-xs leading-relaxed">{r.actionPlan}</td>
                        <td className="p-3 text-center">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {r.targetResidualScore} ({r.residualLevel})
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 font-medium">{r.owner}</td>
                        <td className="p-3 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEditRiskModal(r)}
                              title="Edit Risiko"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRisk(r.id)}
                              title="Hapus Risiko"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CAPA DIGITAL & ANALISIS 6M */}
      {activeSubTab === 'capa' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Daftar Tindakan Korektif &amp; Pencegahan (CAPA Digital)
                </h3>
                <p className="text-xs text-slate-500">
                  Tindakan sistematis atas ketidaksesuaian batch, keausan mesin, temuan audit, dan komplain buyer
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={capaFilter}
                  onChange={(e) => setCapaFilter(e.target.value)}
                  className="py-1.5 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Semua Status CAPA</option>
                  <option value="Open">Open (Baru)</option>
                  <option value="In Progress">In Progress (Berjalan)</option>
                  <option value="Closed">Closed (Selesai)</option>
                </select>

                <button
                  onClick={openAddCapaModal}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Buat CAPA</span>
                </button>
              </div>
            </div>

            {/* CAPA Cards */}
            <div className="space-y-3">
              {capas
                .filter(
                  (c) =>
                    (capaFilter === 'ALL' || c.status === capaFilter) &&
                    matchesPeriodFilter(c.targetDate, periodFilter)
                )
                .map((c) => (
                  <div
                    key={c.id}
                    className="p-5 rounded-2xl border border-slate-200 hover:border-blue-300 transition bg-white shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-blue-700">{c.capaNumber}</span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                          Sumber: {c.source} {c.sourceRefId && `(${c.sourceRefId})`}
                        </span>
                        <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                          Akar 6M: {c.rootCauseCategory}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            c.status === 'Closed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.status === 'In Progress'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {c.status}
                        </span>
                        {c.status !== 'Closed' && (
                          <button
                            onClick={() => handleCloseCapa(c.id)}
                            className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition"
                          >
                            Verifikasi &amp; Tutup CAPA
                          </button>
                        )}
                        <button
                          onClick={() => openEditCapaModal(c)}
                          title="Edit CAPA"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {c.status === 'Open' && (
                          <button
                            onClick={() => handleDeleteCapa(c.id)}
                            title="Hapus CAPA"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900">{c.issueTitle}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{c.nonconformanceDetails}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 text-xs border border-slate-100">
                      <div>
                        <strong className="text-slate-700 block mb-0.5">Analisis Akar Masalah (5-Whys):</strong>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{c.rootCauseAnalysis}</p>
                      </div>
                      <div>
                        <strong className="text-slate-700 block mb-0.5">Tindakan Korektif:</strong>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{c.correctiveAction}</p>
                      </div>
                      <div>
                        <strong className="text-slate-700 block mb-0.5">Tindakan Pencegahan Berulang:</strong>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{c.preventiveAction}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>
                        PIC: <strong className="text-slate-700">{c.assignedTo}</strong> &middot; Target:{' '}
                        {c.targetDate}
                      </span>
                      {c.effectivenessVerified && (
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Efektivitas Terverifikasi: {c.verifiedBy}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: E-AUDIT INTERNAL & KEPUASAN PELANGGAN */}
      {activeSubTab === 'audit-feedback' && (
        <div className="space-y-6">
          {/* Feedback Pelanggan Pabrik Rokok */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Kepuasan &amp; Feedback Pelanggan Industri Kretek (Klausul 9.1.2)
                </h3>
                <p className="text-xs text-slate-500">
                  Evaluasi kinerja mutu dari pabrikan rokok kretek nasional terkemuka
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-bold">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>Rata-rata Rating: {avgCsat} / 5.0</span>
                </div>
                <button
                  onClick={openAddFeedbackModal}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Feedback</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedbacks
                .filter((f) => matchesPeriodFilter(f.date, periodFilter))
                .map((f) => (
                <div key={f.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-xs">{f.clientName}</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < f.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        onClick={() => openEditFeedbackModal(f)}
                        title="Edit Feedback"
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleDeleteFeedback(f.id)}
                        title="Hapus Feedback"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                    Aspek: {f.aspectRated}
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed italic">&ldquo;{f.feedbackText}&rdquo;</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/50">
                    <span>Tanggal: {f.date}</span>
                    <span className="text-emerald-600 font-semibold">{f.followUpStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Mutu Internal */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Riwayat &amp; Temuan Audit Mutu Internal (Klausul 9.2)
                </h3>
                <p className="text-xs text-slate-500">
                  Pemeriksaan kepatuhan proses pengolahan cengkeh terhadap standar ISO 9001:2026
                </p>
              </div>
              <button
                onClick={openAddAuditModal}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Audit</span>
              </button>
            </div>

            <div className="space-y-3">
              {audits
                .filter((a) => matchesPeriodFilter(a.auditDate, periodFilter))
                .map((a) => (
                <div key={a.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-blue-700">{a.auditNumber}</span>
                      <span className="text-slate-400">&middot;</span>
                      <span className="text-xs font-semibold text-slate-900">{a.scope}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          a.status === 'Closed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : a.status === 'In Follow-Up'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {a.status}
                      </span>
                      <button
                        onClick={() => openEditAuditModal(a)}
                        title="Edit Audit"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAudit(a.id)}
                        title="Hapus Audit"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span>Auditee: <strong>{a.auditedDepartment}</strong></span>
                    <span>Lead Auditor: <strong>{a.leadAuditor}</strong></span>
                    <span>Tanggal: <strong>{a.auditDate}</strong></span>
                  </div>

                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-semibold text-[11px]">
                      Major: {a.findingsCount.major}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-semibold text-[11px]">
                      Minor: {a.findingsCount.minor}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold text-[11px]">
                      Peluang Peningkatan (OFI): {a.findingsCount.ofi}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: E-DOCUMENT MANAGEMENT SYSTEM */}
      {activeSubTab === 'edms' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  E-Document Management System (EDMS - Klausul 7.5)
                </h3>
                <p className="text-xs text-slate-500">
                  Daftar induk dokumen mutu terkendali: SOP, Instruksi Kerja, Manual Mutu, dan Formulir Pengujian
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={docCategoryFilter}
                  onChange={(e) => setDocCategoryFilter(e.target.value)}
                  className="py-1.5 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Semua Kategori Dokumen</option>
                  <option value="SOP">SOP (Standar Operasional)</option>
                  <option value="Instruksi Kerja (IK)">Instruksi Kerja (IK)</option>
                  <option value="Formulir QC">Formulir QC</option>
                  <option value="Manual Mutu">Manual Mutu</option>
                  <option value="Spesifikasi Bahan">Spesifikasi Bahan</option>
                </select>
                <button
                  onClick={openAddDocModal}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Dokumen</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">No. Dokumen &amp; Judul</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3 text-center">Versi</th>
                    <th className="p-3">Tanggal Berlaku</th>
                    <th className="p-3">Klausul Ref</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3">Disetujui Oleh</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {docs
                    .filter(
                      (d) =>
                        (docCategoryFilter === 'ALL' || d.category === docCategoryFilter) &&
                        matchesPeriodFilter(d.effectiveDate, periodFilter)
                    )
                    .map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/60 transition">
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(d)}
                            className="text-left group focus:outline-none"
                          >
                            <span className="font-mono font-bold text-blue-700 block group-hover:underline">
                              {d.docNumber}
                            </span>
                            <span className="font-semibold text-slate-900 block mt-0.5 group-hover:text-blue-700 transition">
                              {d.title}
                            </span>
                            {d.fileName ? (
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                                <FileText className="h-3 w-3" />
                                {d.fileName}
                              </span>
                            ) : (
                              <span className="inline-block mt-1 text-[10px] text-slate-400">
                                Klik untuk lihat / unduh ringkasan
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="p-3 text-slate-600 font-medium">{d.category}</td>
                        <td className="p-3 text-center font-mono font-bold text-slate-800">{d.version}</td>
                        <td className="p-3 text-slate-600">{d.effectiveDate}</td>
                        <td className="p-3 text-blue-700 font-medium">{d.clauseRef}</td>
                        <td className="p-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              d.status === 'Effective'
                                ? 'bg-emerald-100 text-emerald-800'
                                : d.status === 'Under Review'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-700 font-medium">{d.approvedBy}</td>
                        <td className="p-3 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => setPreviewDoc(d)}
                              title="Lihat Dokumen"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDownloadDoc(d)}
                              title="Unduh Dokumen"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => openEditDocModal(d)}
                              title="Edit Dokumen"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteDoc(d.id)}
                              title="Hapus Dokumen"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: SKILL MATRIX & PESTEL */}
      {activeSubTab === 'skills-pestel' && (
        <div className="space-y-6">
          {/* Skill Matrix Karyawan */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Digital Skill Matrix &amp; Kompetensi Karyawan (Klausul 7.2)
                </h3>
                <p className="text-xs text-slate-500">
                  Pemetaan keahlian teknis operator mesin rotary, asah pisau, analis QC, dan staf gudang
                </p>
              </div>
              <button
                onClick={openAddSkillModal}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Karyawan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.map((s) => (
                <div key={s.employeeId} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{s.name}</h4>
                      <p className="text-[11px] text-slate-500">{s.position} &middot; {s.department}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        Kompetensi: {s.overallCompetencyPct}%
                      </span>
                      <button
                        onClick={() => openEditSkillModal(s)}
                        title="Edit Skill Karyawan"
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSkill(s.employeeId)}
                        title="Hapus Karyawan"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200/60">
                    {s.skills.map((sk, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 truncate max-w-[220px]">{sk.skillName}</span>
                        <div className="flex items-center gap-1 font-mono text-[11px]">
                          <span className="font-bold text-slate-800">Lv {sk.actualLevel}</span>
                          <span className="text-slate-400">/ Lv {sk.requiredLevel}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="text-[10px] text-slate-400 block mb-1">Sertifikasi &amp; Lisensi:</span>
                    <div className="flex flex-wrap gap-1">
                      {s.certifications.map((c, i) => (
                        <span key={i} className="text-[10px] font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PESTEL 6 Dimensi Agribisnis */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Analisis Konteks Eksternal &amp; Internal PESTEL (Klausul 4.1)
                </h3>
                <p className="text-xs text-slate-500">
                  Pemantauan faktor makro yang memengaruhi mutu dan kelangsungan industri perajangan cengkeh
                </p>
              </div>
              <button
                onClick={openAddPestelModal}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Isu PESTEL</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {pestel.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">{p.category}</span>
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.type === 'Peluang' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.type}
                      </span>
                      <button
                        onClick={() => openEditPestelModal(p)}
                        title="Edit Isu PESTEL"
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleDeletePestel(p.id)}
                        title="Hapus Isu PESTEL"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs leading-snug">{p.title}</h4>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{p.description}</p>
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                    Aksi: <strong>{p.strategicAction}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL BUAT / EDIT CAPA */}
      {isAddCapaModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingCapa ? `Edit Tiket ${editingCapa.capaNumber}` : 'Buat Tiket CAPA Digital'}
                  </h3>
                  <p className="text-xs text-slate-500">Corrective and Preventive Action - Klausul 10.2 ISO 9001:2026</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddCapaModalOpen(false);
                  setEditingCapa(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCapaSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Judul Ketidaksesuaian / Isu Mutu *</label>
                <input
                  type="text"
                  required
                  placeholder="mis. Persentase debu siklon batch BAT-003 melampaui batas 6.5%"
                  value={newCapaTitle}
                  onChange={(e) => setNewCapaTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Sumber Masalah</label>
                  <select
                    value={newCapaSource}
                    onChange={(e) => setNewCapaSource(e.target.value as CapaSource)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Inspeksi QC Batch">Inspeksi QC Batch</option>
                    <option value="Kerusakan Mesin">Kerusakan Mesin</option>
                    <option value="Temuan Audit Internal">Temuan Audit Internal</option>
                    <option value="Komplain Pelanggan">Komplain Pelanggan</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kategori Akar Masalah 6M</label>
                  <select
                    value={newCapaRootCause}
                    onChange={(e) => setNewCapaRootCause(e.target.value as RootCause6M)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 font-semibold text-purple-700"
                  >
                    <option value="Machine (Mesin)">Machine (Mesin &amp; Pisau)</option>
                    <option value="Man (SDM)">Man (SDM &amp; Operator)</option>
                    <option value="Method (Metode)">Method (Metode &amp; SOP)</option>
                    <option value="Material (Bahan)">Material (Bahan Mentah Cengkeh)</option>
                    <option value="Measurement (Pengukuran)">Measurement (Alat Ukur / Moisture)</option>
                    <option value="Milieu (Lingkungan)">Milieu (Lingkungan &amp; Siklon)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">PIC / Penanggung Jawab</label>
                  <input
                    type="text"
                    value={newCapaAssignee}
                    onChange={(e) => setNewCapaAssignee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Selesai</label>
                  <input
                    type="date"
                    value={newCapaTargetDate}
                    onChange={(e) => setNewCapaTargetDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Status Tiket</label>
                  <select
                    value={newCapaStatus}
                    onChange={(e) => setNewCapaStatus(e.target.value as CapaStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Rincian Masalah / Non-Conformance Details *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Jelaskan temuan fakta di lapangan, nilai terukur, dan deviasi terhadap standar mutu..."
                  value={newCapaDetails}
                  onChange={(e) => setNewCapaDetails(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Analisis Akar Masalah (5-Whys Method)</label>
                <textarea
                  rows={2}
                  placeholder="Why 1 -> Why 2 -> Why 3: Telusuri hingga ke penyebab fundamental sistemik..."
                  value={newCapa5Why}
                  onChange={(e) => setNewCapa5Why(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tindakan Korektif (Perbaikan)</label>
                  <input
                    type="text"
                    placeholder="mis. Asah dan ganti pisau rotary cadangan"
                    value={newCapaCorrective}
                    onChange={(e) => setNewCapaCorrective(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tindakan Pencegahan (Preventive)</label>
                  <input
                    type="text"
                    placeholder="mis. Pasang alarm jam aus di layar operator"
                    value={newCapaPreventive}
                    onChange={(e) => setNewCapaPreventive(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCapaModalOpen(false);
                    setEditingCapa(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md transition active:scale-95"
                >
                  {editingCapa ? 'Simpan Perubahan' : 'Terbitkan CAPA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT NAMA PERUSAHAAN */}
      {isEditCompanyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Edit Nama Perusahaan</h3>
              </div>
              <button
                onClick={() => setIsEditCompanyOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCompany} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nama Perusahaan / Pabrik *</label>
                <input
                  type="text"
                  required
                  value={draftCompanyName}
                  onChange={(e) => setDraftCompanyName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditCompanyOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Nama
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT RISK REGISTER */}
      {isRiskModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingRisk ? `Edit Risiko ${editingRisk.code}` : 'Tambah Risiko Mutu 5x5'}
                  </h3>
                  <p className="text-xs text-slate-500">Evaluasi Risk Register - Klausul 6.1 ISO 9001:2026</p>
                </div>
              </div>
              <button
                onClick={() => setIsRiskModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRisk} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Judul / Deskripsi Risiko *</label>
                <input
                  type="text"
                  required
                  value={riskTitle}
                  onChange={(e) => setRiskTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kategori Risiko</label>
                  <select
                    value={riskCategory}
                    onChange={(e) => setRiskCategory(e.target.value as QualityRisk['category'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Kualitas Produk">Kualitas Produk</option>
                    <option value="Operasional Mesin">Operasional Mesin</option>
                    <option value="Rantai Pasok">Rantai Pasok</option>
                    <option value="K3 & Lingkungan">K3 &amp; Lingkungan</option>
                    <option value="Kepatuhan Regulasi">Kepatuhan Regulasi</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Departemen</label>
                  <input
                    type="text"
                    required
                    value={riskDept}
                    onChange={(e) => setRiskDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Likelihood (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={riskLikelihood}
                    onChange={(e) => setRiskLikelihood(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Impact (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={riskImpact}
                    onChange={(e) => setRiskImpact(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Residual</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={riskTargetResidual}
                    onChange={(e) => setRiskTargetResidual(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Kontrol Saat Ini</label>
                <input
                  type="text"
                  value={riskExistingControls}
                  onChange={(e) => setRiskExistingControls(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Rencana Pengendalian &amp; Mitigasi *</label>
                <textarea
                  rows={2}
                  required
                  value={riskActionPlan}
                  onChange={(e) => setRiskActionPlan(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Penanggung Jawab</label>
                  <input
                    type="text"
                    required
                    value={riskOwner}
                    onChange={(e) => setRiskOwner(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Status</label>
                  <select
                    value={riskStatus}
                    onChange={(e) => setRiskStatus(e.target.value as QualityRisk['status'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Open">Open</option>
                    <option value="Mitigated">Mitigated</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsRiskModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Risiko
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT E-AUDIT */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingAudit ? `Edit Audit ${editingAudit.auditNumber}` : 'Tambah Catatan E-Audit Internal'}
                </h3>
              </div>
              <button
                onClick={() => setIsAuditModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAudit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">No. Audit *</label>
                  <input
                    type="text"
                    required
                    value={auditNumber}
                    onChange={(e) => setAuditNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tanggal Audit</label>
                  <input
                    type="date"
                    required
                    value={auditDate}
                    onChange={(e) => setAuditDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Ruang Lingkup (Scope) *</label>
                <input
                  type="text"
                  required
                  value={auditScope}
                  onChange={(e) => setAuditScope(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Departemen Diaudit</label>
                  <input
                    type="text"
                    required
                    value={auditDept}
                    onChange={(e) => setAuditDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Lead Auditor</label>
                  <input
                    type="text"
                    required
                    value={auditLeadAuditor}
                    onChange={(e) => setAuditLeadAuditor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Klausul Dicakup (pisahkan koma)</label>
                <input
                  type="text"
                  value={auditClauses}
                  onChange={(e) => setAuditClauses(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Major</label>
                  <input
                    type="number"
                    min={0}
                    value={auditMajor}
                    onChange={(e) => setAuditMajor(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Minor</label>
                  <input
                    type="number"
                    min={0}
                    value={auditMinor}
                    onChange={(e) => setAuditMinor(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">OFI</label>
                  <input
                    type="number"
                    min={0}
                    value={auditOfi}
                    onChange={(e) => setAuditOfi(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Status</label>
                  <select
                    value={auditStatus}
                    onChange={(e) => setAuditStatus(e.target.value as InternalAuditRecord['status'])}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Open">Open</option>
                    <option value="In Follow-Up">In Follow-Up</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT KEPUASAN PELANGGAN */}
      {isFeedbackModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                  <Star className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingFeedback ? 'Edit Feedback Pelanggan' : 'Tambah Feedback Pelanggan (CSAT)'}
                </h3>
              </div>
              <button
                onClick={() => setIsFeedbackModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFeedback} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nama Klien / Pabrikan *</label>
                  <input
                    type="text"
                    required
                    value={fbClientName}
                    onChange={(e) => setFbClientName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={fbDate}
                    onChange={(e) => setFbDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Aspek Dinilai</label>
                  <select
                    value={fbAspect}
                    onChange={(e) => setFbAspect(e.target.value as CustomerFeedbackRecord['aspectRated'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Kualitas Rajangan Prima">Kualitas Rajangan Prima</option>
                    <option value="Kadar Debu & Abu">Kadar Debu &amp; Abu</option>
                    <option value="Ketepatan Waktu (OTIF)">Ketepatan Waktu (OTIF)</option>
                    <option value="Respons Layanan">Respons Layanan</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Rating Bintang (1-5)</label>
                  <div className="flex items-center gap-1.5 py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= fbRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Ulasan / Komentar Pelanggan *</label>
                <textarea
                  rows={3}
                  required
                  value={fbText}
                  onChange={(e) => setFbText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Status Tindak Lanjut</label>
                <select
                  value={fbStatus}
                  onChange={(e) => setFbStatus(e.target.value as CustomerFeedbackRecord['followUpStatus'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Resolved">Resolved</option>
                  <option value="Under Review">Under Review</option>
                  <option value="No Action Needed">No Action Needed</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFeedbackModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT E-DOCUMENT (EDMS) */}
      {isDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingDoc ? `Edit Dokumen ${editingDoc.docNumber}` : 'Tambah Dokumen Terkendali (EDMS)'}
                </h3>
              </div>
              <button
                onClick={() => setIsDocModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDoc} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">No. Dokumen *</label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kategori</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="SOP">SOP</option>
                    <option value="Instruksi Kerja (IK)">Instruksi Kerja (IK)</option>
                    <option value="Formulir QC">Formulir QC</option>
                    <option value="Manual Mutu">Manual Mutu</option>
                    <option value="Spesifikasi Bahan">Spesifikasi Bahan</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Versi</label>
                  <input
                    type="text"
                    required
                    value={docVersion}
                    onChange={(e) => setDocVersion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Judul Dokumen *</label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tanggal Berlaku</label>
                  <input
                    type="date"
                    value={docEffectiveDate}
                    onChange={(e) => setDocEffectiveDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tanggal Review</label>
                  <input
                    type="date"
                    value={docReviewDate}
                    onChange={(e) => setDocReviewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Status</label>
                  <select
                    value={docStatus}
                    onChange={(e) => setDocStatus(e.target.value as ControlledDocument['status'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Effective">Effective</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Draft">Draft</option>
                    <option value="Superseded">Superseded</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Disusun Oleh</label>
                  <input
                    type="text"
                    value={docPreparedBy}
                    onChange={(e) => setDocPreparedBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Disetujui Oleh</label>
                  <input
                    type="text"
                    value={docApprovedBy}
                    onChange={(e) => setDocApprovedBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Klausul Ref</label>
                  <input
                    type="text"
                    value={docClauseRef}
                    onChange={(e) => setDocClauseRef(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Upload File PDF / Word */}
              <div className="p-3.5 rounded-2xl border border-dashed border-blue-300 bg-blue-50/40 space-y-2">
                <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Upload className="h-4 w-4 text-blue-600" />
                  <span>Unggah File Dokumen (PDF / Word .doc, .docx)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleDocFileChange}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                />
                {docFileName && (
                  <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-blue-200 text-[11px]">
                    <span className="font-semibold text-blue-800 truncate">
                      File terlampir: {docFileName}{' '}
                      {docFileSize ? `(${(docFileSize / 1024).toFixed(1)} KB)` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDocFileName('');
                        setDocFileType('');
                        setDocFileSize(undefined);
                        setDocDownloadUrl('');
                      }}
                      className="text-rose-600 font-bold hover:underline ml-2 shrink-0"
                    >
                      Hapus File
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsDocModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Dokumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT SKILL MATRIX */}
      {isSkillModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingSkill ? `Edit Kompetensi ${editingSkill.name}` : 'Tambah Karyawan ke Skill Matrix'}
                </h3>
              </div>
              <button
                onClick={() => setIsSkillModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSkill} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nama Karyawan *</label>
                  <input
                    type="text"
                    required
                    value={skName}
                    onChange={(e) => setSkName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Jabatan / Posisi *</label>
                  <input
                    type="text"
                    required
                    value={skPosition}
                    onChange={(e) => setSkPosition(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Departemen</label>
                  <input
                    type="text"
                    value={skDept}
                    onChange={(e) => setSkDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Skor Kompetensi (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={skPct}
                    onChange={(e) => setSkPct(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Daftar Keahlian (Level 1-4)</label>
                  <button
                    type="button"
                    onClick={() =>
                      setSkItems((prev) => [...prev, { skillName: '', requiredLevel: 3, actualLevel: 3 }])
                    }
                    className="text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    + Tambah Baris Skill
                  </button>
                </div>
                {skItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Nama keahlian..."
                      value={item.skillName}
                      onChange={(e) =>
                        setSkItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, skillName: e.target.value } : row))
                        )
                      }
                      className="col-span-7 px-2.5 py-1.5 rounded-xl border border-slate-200"
                    />
                    <input
                      type="number"
                      min={1}
                      max={4}
                      title="Actual Level"
                      value={item.actualLevel}
                      onChange={(e) =>
                        setSkItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, actualLevel: Number(e.target.value) } : row
                          )
                        )
                      }
                      className="col-span-2 px-2 py-1.5 rounded-xl border border-slate-200 text-center"
                    />
                    <input
                      type="number"
                      min={1}
                      max={4}
                      title="Required Level"
                      value={item.requiredLevel}
                      onChange={(e) =>
                        setSkItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, requiredLevel: Number(e.target.value) } : row
                          )
                        )
                      }
                      className="col-span-2 px-2 py-1.5 rounded-xl border border-slate-200 text-center"
                    />
                    <button
                      type="button"
                      onClick={() => setSkItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Sertifikasi &amp; Lisensi (satu per baris)
                </label>
                <textarea
                  rows={2}
                  value={skCerts}
                  onChange={(e) => setSkCerts(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsSkillModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Kompetensi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT PESTEL */}
      {isPestelModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingPestel ? 'Edit Isu PESTEL' : 'Tambah Isu Konteks PESTEL'}
                </h3>
              </div>
              <button
                onClick={() => setIsPestelModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePestel} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Dimensi PESTEL</label>
                  <select
                    value={pestelCategory}
                    onChange={(e) => setPestelCategory(e.target.value as PestelCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Politik">Politik</option>
                    <option value="Ekonomi">Ekonomi</option>
                    <option value="Sosial">Sosial</option>
                    <option value="Teknologi">Teknologi</option>
                    <option value="Lingkungan">Lingkungan</option>
                    <option value="Hukum">Hukum</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Sifat Isu</label>
                  <select
                    value={pestelType}
                    onChange={(e) => setPestelType(e.target.value as IssueType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Risiko">Risiko</option>
                    <option value="Peluang">Peluang</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Dampak</label>
                  <select
                    value={pestelImpact}
                    onChange={(e) => setPestelImpact(e.target.value as IssueImpact)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Judul Isu *</label>
                <input
                  type="text"
                  required
                  value={pestelTitle}
                  onChange={(e) => setPestelTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Deskripsi Dampak *</label>
                <textarea
                  rows={2}
                  required
                  value={pestelDesc}
                  onChange={(e) => setPestelDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Aksi Strategis</label>
                <input
                  type="text"
                  value={pestelAction}
                  onChange={(e) => setPestelAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Penanggung Jawab</label>
                <input
                  type="text"
                  value={pestelOwner}
                  onChange={(e) => setPestelOwner(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsPestelModalOpen(false)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                >
                  Simpan Isu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL PREVIEW & UNDUH DOKUMEN EDMS */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-700">{previewDoc.docNumber}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {previewDoc.category} &middot; {previewDoc.version}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {previewDoc.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{previewDoc.title}</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Berlaku: {previewDoc.effectiveDate} &middot; Disusun: {previewDoc.preparedBy} &middot; Disetujui:{' '}
                    {previewDoc.approvedBy} ({previewDoc.clauseRef})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {previewDoc.downloadUrl &&
            (previewDoc.fileType?.includes('pdf') || previewDoc.fileName?.toLowerCase().endsWith('.pdf')) ? (
              <div className="space-y-2">
                <iframe
                  src={previewDoc.downloadUrl}
                  title={previewDoc.title}
                  className="w-full h-[60vh] rounded-2xl border border-slate-200 bg-slate-100"
                />
              </div>
            ) : previewDoc.downloadUrl ? (
              <div className="p-6 rounded-2xl border border-blue-200 bg-blue-50/50 text-center space-y-3">
                <FileText className="h-10 w-10 text-blue-600 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Dokumen Word Terlampir: {previewDoc.fileName}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {previewDoc.fileSize ? `Ukuran file: ${(previewDoc.fileSize / 1024).toFixed(1)} KB. ` : ''}
                    File format Microsoft Word (.doc/.docx) siap diunduh untuk dibuka secara penuh.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-3">
                <FileText className="h-10 w-10 text-slate-400 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-slate-800">Belum Ada File PDF / Word Terlampir</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Anda dapat mengunggah file PDF atau Word untuk dokumen ini melalui tombol Edit Dokumen, atau unduh
                    ringkasan metadata dokumen terkendali.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  const target = previewDoc;
                  setPreviewDoc(null);
                  openEditDocModal(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{previewDoc.downloadUrl ? 'Ganti File PDF/Word' : 'Upload File PDF/Word'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadDoc(previewDoc)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md transition active:scale-95"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{previewDoc.downloadUrl ? 'Unduh Dokumen' : 'Unduh Ringkasan (.txt)'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
