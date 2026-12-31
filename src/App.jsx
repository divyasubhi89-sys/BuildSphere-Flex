
import { useEffect, useRef, useState } from 'react'
import jsPDF from 'jspdf'
import { supabase } from './supabase'
import './App.css'

const professions = [
  'Civil Engineer',
  'Structural Engineer',
  'Electrical Engineer',
  'Mechanical Engineer',
  'Architect',
  'Contractor',
  'Site Supervisor',
  'Project Manager',
  'Engineering Student',
  'Other'
]

const constructionTypes = [
  { name: 'New House Construction', categories: ['Foundation', 'Structural Work', 'Brickwork', 'Plastering', 'Roofing', 'Flooring', 'Painting'] },
  { name: 'House Renovation', categories: ['Demolition', 'Wall Repair', 'Flooring', 'Painting', 'Electrical Repair', 'Plumbing Repair'] },
  { name: 'Building Restoration', categories: ['Structural Repair', 'Crack Repair', 'Masonry Restoration', 'Waterproofing', 'Roof Restoration'] },
  { name: 'Commercial Construction', categories: ['Foundation', 'Structural Work', 'Brickwork', 'Electrical Work', 'Plumbing', 'Finishing'] },
  { name: 'Other', categories: ['Custom Work'] }
]

const workActivitiesByCategory = {
  Foundation: ['Site excavation', 'Soil preparation', 'PCC work', 'Footing reinforcement', 'Concrete pouring', 'Foundation curing'],
  'Structural Work': ['Column reinforcement', 'Beam reinforcement', 'Slab reinforcement', 'Formwork', 'Concrete pouring', 'Curing'],
  Brickwork: ['Brick laying', 'Mortar preparation', 'Wall construction', 'Joint finishing'],
  Plastering: ['Surface preparation', 'Internal plastering', 'External plastering', 'Curing'],
  Roofing: ['Roof framework', 'Roof installation', 'Waterproofing', 'Finishing'],
  Flooring: ['Floor preparation', 'Tile laying', 'Grouting', 'Floor polishing'],
  Painting: ['Surface cleaning', 'Putty application', 'Primer coating', 'First coat painting', 'Final coat painting'],
  Demolition: ['Site inspection', 'Wall removal', 'Debris clearance'],
  'Wall Repair': ['Crack inspection', 'Surface preparation', 'Crack filling', 'Wall finishing'],
  'Electrical Repair': ['Wiring inspection', 'Cable replacement', 'Switch installation', 'Testing'],
  'Plumbing Repair': ['Pipe inspection', 'Leak repair', 'Pipe replacement', 'Water testing'],
  'Structural Repair': ['Structural inspection', 'Crack assessment', 'Reinforcement repair', 'Concrete repair'],
  'Crack Repair': ['Crack inspection', 'Crack cleaning', 'Crack filling', 'Surface finishing'],
  'Masonry Restoration': ['Masonry inspection', 'Damaged brick removal', 'Brick replacement', 'Joint finishing'],
  Waterproofing: ['Surface preparation', 'Waterproof coating', 'Leak testing', 'Protective finishing'],
  'Roof Restoration': ['Roof inspection', 'Damaged material removal', 'Roof repair', 'Waterproofing'],
  'Electrical Work': ['Electrical layout', 'Conduit installation', 'Wiring', 'Electrical testing'],
  Plumbing: ['Pipe layout', 'Pipe installation', 'Fixture installation', 'Leak testing'],
  Finishing: ['Surface preparation', 'Putty application', 'Painting', 'Final inspection'],
  'Custom Work': ['Site inspection', 'Work planning', 'Custom activity']
}

const defaultWidgets = [
  'projects',
  'engineering_tools',
  'documents',
  'ai_assistant',
  'reports',
  'quick_actions'
]

const operationsModules = [
  { id: 'workers', icon: '👷', title: 'Workers & Payroll', description: 'Worker directory, employment details, attendance-linked wages, overtime and payroll.', fields: ['name','worker_id','role','project','contact','email','address','joining_date','status','wage_basis','wage_rate','working_days','days_worked','hours_worked','overtime_hours','overtime_rate','advance','deductions','salary_period','period_start','period_end','date','notes'] },
  { id: 'attendance', icon: '🕒', title: 'Attendance', description: 'Daily attendance, working hours, overtime, leave and payroll-linked worker records.', fields: ['worker_id','project','date','status','shift','hours_worked','overtime_hours','check_in','check_out','location','notes'] },
  { id: 'materials', icon: '🧱', title: 'Material Inventory', description: 'Material stock ledger, receipts, issues, valuation and reorder alerts.', fields: ['name','material_code','project','transaction_type','quantity','unit','unit_cost','amount','supplier_name','invoice_number','reorder_level','storage_location','date','notes'] },
  { id: 'suppliers', icon: '🚚', title: 'Suppliers & Purchases', description: 'Supplier directory, purchase orders, material purchases, payment and delivery tracking.', fields: ['name','supplier_id','contact_person','contact','email','address','category','project','purchase_order','material_name','quantity','unit','unit_cost','amount','date','due_date','delivery_status','payment_status','invoice_number','notes'] },
  { id: 'site_diary', icon: '📋', title: 'Site Diary', description: 'Daily site report covering weather, labour, work progress, materials, delays, issues and safety.', fields: ['name','project','date','location','weather','site_supervisor','work_completed','work_in_progress','progress_percent','workers_present','equipment_used','materials_used','quantity','unit','delay_status','delay_reason','issues','safety_observations','corrective_actions','photo_links','document_links','notes'] },
  { id: 'expenses', icon: '💳', title: 'Expenses & Budget', description: 'Project budgets, expense claims, cost categories, approvals and balance tracking.', fields: ['name','project','category','expense_type','date','amount','payment_method','paid_to','receipt_reference','status','approved_by','budget_amount','notes'] },
  { id: 'invoices', icon: '🧾', title: 'Invoices & Payments', description: 'Client invoices, billing milestones, receipts, due dates and outstanding balances.', fields: ['name','invoice_number','project','contact','date','due_date','amount','tax_percent','tax_amount','total_amount','paid_amount','balance_amount','payment_method','payment_reference','status','notes'] },
  { id: 'quotations', icon: '📑', title: 'Quotations & Estimates', description: 'Client quotations, BOQ estimates, validity, tax and approval tracking.', fields: ['name','quotation_number','project','contact','date','due_date','valid_until','category','quantity','unit','unit_cost','amount','tax_percent','total_amount','status','terms_conditions','notes'] },
  { id: 'schedule', icon: '📅', title: 'Schedule & Milestones', description: 'Project activities, planned and actual dates, dependencies, owners and progress.', fields: ['name','project','category','date','due_date','actual_start','actual_finish','status','progress_percent','assigned_to','priority','dependency','duration_days','notes'] },
  { id: 'team', icon: '🤝', title: 'Team & Collaboration', description: 'Team directory, project responsibilities, assignments and approval status.', fields: ['name','worker_id','role','department','project','contact','email','reporting_manager','assigned_to','responsibility','permission_level','status','date','notes'] },
  { id: 'clients', icon: '🏢', title: 'Clients', description: 'Client directory, contact details, linked projects and account notes.', fields: ['name','client_id','contact_person','contact','email','alternate_contact','website','address','project','location','industry','lead_source','tax_id','status','date','amount','notes'] },
  { id: 'equipment', icon: '🚜', title: 'Equipment & Machinery', description: 'Equipment register, allocation, rental, maintenance and operating status.', fields: ['name','equipment_id','category','brand','model','ownership_type','project','assigned_to','quantity','unit','status','location','date','due_date','purchase_cost','rental_cost','rental_basis','operating_hours','fuel_type','maintenance_date','next_service_date','insurance_expiry','operator','notes'] },
  { id: 'quality', icon: '🔍', title: 'Quality Control', description: 'Inspection plans, test results, non-conformities and corrective action closure.', fields: ['name','project','inspection_type','date','location','inspector','test_name','sample_id','laboratory','test_reference','standard_reference','measured_value','measurement_unit','acceptance_criteria','result','severity','ncr_number','status','assigned_to','corrective_actions','closure_date','evidence_link','notes'] },
  { id: 'safety', icon: '🦺', title: 'Safety Management', description: 'Safety inspections, toolbox talks, hazards, incidents, PPE and corrective actions.', fields: ['name','project','safety_type','date','incident_date','location','reported_by','hazard_category','hazard_description','likelihood','severity','risk_level','people_involved','ppe_status','investigation_findings','first_aid_details','status','assigned_to','action_due_date','corrective_actions','closure_date','incident_reference','evidence_link','notes'] },
  { id: 'learning', icon: '🎓', title: 'Learning & Resources', description: 'Engineering learning notes, reference material, formulas and progress.', fields: ['name','category','date','resource_type','subject','reference_link','duration_hours','due_date','status','progress_percent','bookmarked','notes'] },
  { id: 'bim', icon: '🏗️', title: 'Drawings & BIM Register', description: 'Drawing and model register with discipline, revision, issue and approval tracking.', fields: ['name','project','drawing_number','category','discipline','revision','document_type','date','submission_date','issue_date','due_date','status','prepared_by','checked_by','approved_by','revision_notes','approval_comments','file_link','notes'] }
]

const modules = [
  { id: 'projects', icon: '📁', title: 'My Projects', description: 'Manage your engineering projects.' },
  { id: 'engineering_tools', icon: '🧮', title: 'Engineering Tools', description: 'Explore engineering calculators.' },
  { id: 'design_studio', icon: '📐', title: 'Engineering Design Studio', description: 'Create 2D CAD drawings, explore 3D concepts and organize engineering discipline layouts.' },
  { id: 'documents', icon: '📄', title: 'Documents', description: 'Organize your project files.' },
  { id: 'ai_assistant', icon: '🤖', title: 'AI Assistant', description: 'Get engineering assistance.' },
  { id: 'reports', icon: '📊', title: 'Reports', description: 'Create project reports.' },
  { id: 'collaboration', icon: '👥', title: 'Collaboration', description: 'Work with your team.' },
  { id: 'tool_builder', icon: '🛠️', title: 'Build Your Own Tool', description: 'Create custom calculators.' },
  { id: 'quick_actions', icon: '⚡', title: 'Quick Actions', description: 'Access common actions quickly.' },
  ...operationsModules
]


const emptyProjectForm = {
  name: '',
  description: '',
  start_date: '',
  due_date: '',
  status: 'Not Started',
  progress: 0,
  project_type: '',
  work_category: '',
  work_activities: [],
  work_activity_status: {}
}

const emptyTaskForm = {
  project_id: '',
  title: '',
  description: '',
  priority: 'Medium',
  due_date: ''
}

const projectStatuses = ['Not Started', 'In Progress', 'Completed', 'On Hold']

function getActivitiesForCategory(category) {
  const match = Object.entries(workActivitiesByCategory).find(
    ([name]) => name.toLowerCase() === (category || '').trim().toLowerCase()
  )
  return match ? match[1] : []
}

function calculateActivityProgress(activities = [], statuses = {}) {
  if (!activities.length) return null
  const completed = activities.filter(
    (activity) => statuses?.[activity] === 'Completed'
  ).length
  return Math.round((completed / activities.length) * 100)
}

function getProjectProgress(project) {
  if (project.work_activities?.length) {
    return calculateActivityProgress(
      project.work_activities,
      project.work_activity_status || {}
    )
  }
  return Number(project.progress) || 0
}

function getProjectStatus(project) {
  if (project.status === 'On Hold') return 'On Hold'

  const activities = project.work_activities || []
  if (!activities.length) return project.status || 'Not Started'

  const statuses = activities.map(
    (activity) => project.work_activity_status?.[activity] || 'Pending'
  )

  if (statuses.every((status) => status === 'Completed')) return 'Completed'

  if (statuses.some(
    (status) => status === 'Completed' || status === 'In Progress'
  )) return 'In Progress'

  return 'Not Started'
}

function calculateWorkerPayroll(data = {}) {
  const rate = Math.max(0, Number(data.wage_rate) || 0)
  const days = Math.max(0, Number(data.days_worked) || 0)
  const workingDays = Math.max(1, Number(data.working_days) || 26)
  const hours = Math.max(0, Number(data.hours_worked) || days * 8)
  const overtimeHours = Math.max(0, Number(data.overtime_hours) || 0)
  const overtimeRate = Math.max(0, Number(data.overtime_rate) || 0)
  const advance = Math.max(0, Number(data.advance) || 0)
  const deductions = Math.max(0, Number(data.deductions) || 0)
  const basis = data.wage_basis || 'Daily'
  const basePay = basis === 'Monthly'
    ? rate * Math.min(days / workingDays, 1)
    : basis === 'Hourly' ? rate * hours : rate * days
  const overtimePay = overtimeHours * overtimeRate
  const grossPay = basePay + overtimePay
  return { basePay, overtimePay, grossPay, advance, deductions, netPay: Math.max(0, grossPay - advance - deductions), daysWorked: days, hoursWorked: hours, overtimeHours }
}

function getAttendanceSummary(records = [], workerId, workerName, startDate = '', endDate = '') {
  const entries = records.filter((record) => {
    if (record.record_type !== 'attendance') return false
    const data = record.data || {}
    const matchesWorker = workerId
      ? data.worker_id === workerId
      : (data.name || record.title || '').trim().toLowerCase() === (workerName || '').trim().toLowerCase()
    if (!matchesWorker) return false
    const date = data.date || ''
    return (!startDate || date >= startDate) && (!endDate || date <= endDate)
  })
  const daysWorked = entries.reduce((sum, record) => {
    const status = record.data?.status
    return sum + (status === 'Present' ? 1 : status === 'Half Day' ? 0.5 : 0)
  }, 0)
  const hoursWorked = entries.reduce((sum, record) => {
    const enteredHours = Math.max(0, Number(record.data?.hours_worked) || 0)
    if (enteredHours > 0) return sum + enteredHours
    return sum + (record.data?.status === 'Present' ? 8 : record.data?.status === 'Half Day' ? 4 : 0)
  }, 0)
  const overtimeHours = entries.reduce((sum, record) => sum + Math.max(0, Number(record.data?.overtime_hours) || 0), 0)
  return { entries, daysWorked, hoursWorked, overtimeHours }
}

export default function App() {
  const fileInputRef = useRef(null)
  const [mode, setMode] = useState('login')
  const [authPage, setAuthPage] = useState('welcome')
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [settingsFullName, setSettingsFullName] = useState('')
  const [settingsProfession, setSettingsProfession] = useState('')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [profession, setProfession] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [workspaceName, setWorkspaceName] = useState('My Workspace')
  const [widgets, setWidgets] = useState(defaultWidgets)
  const [theme, setTheme] = useState('light')
  const [editMode, setEditMode] = useState(false)

  const [recentItems, setRecentItems] = useState([])
  const [recentProjects, setRecentProjects] = useState([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeQuickAction, setActiveQuickAction] = useState('')

  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
    const [concreteLength, setConcreteLength] = useState('')
  const [concreteWidth, setConcreteWidth] = useState('')
  const [concreteHeight, setConcreteHeight] = useState('')
  const [concreteResult, setConcreteResult] = useState(null)
  const [wallLength, setWallLength] = useState('')
const [wallHeight, setWallHeight] = useState('')
const [brickResult, setBrickResult] = useState(null)
const [steelDiameter, setSteelDiameter] = useState('')
const [steelLength, setSteelLength] = useState('')
const [steelResult, setSteelResult] = useState(null)
const [materialConcreteVolume, setMaterialConcreteVolume] = useState('')
const [materialMixRatio, setMaterialMixRatio] = useState('1:2:4')
const [materialResult, setMaterialResult] = useState(null)
const [calculationHistory, setCalculationHistory] = useState([])
const [editingCalculationId, setEditingCalculationId] = useState(null)
const [calculationSearch, setCalculationSearch] = useState('')
const [reportProjectName, setReportProjectName] = useState('')
  const [taskForm, setTaskForm] = useState(emptyTaskForm)
  const [loadingTasks, setLoadingTasks] = useState(false)
  const [savingTask, setSavingTask] = useState(false)

  const [projectForm, setProjectForm] = useState(emptyProjectForm)
  const [editingProject, setEditingProject] = useState(null)
  const [projectSearch, setProjectSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('All')
  const [projectSort, setProjectSort] = useState('newest')
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [savingProject, setSavingProject] = useState(false)

  const [selectedFile, setSelectedFile] = useState(null)
const [documents, setDocuments] = useState([])
const [documentProjectId, setDocumentProjectId] = useState('general')
const [documentSearch, setDocumentSearch] = useState('')
const [loadingDocuments, setLoadingDocuments] = useState(false)
const [uploadingDocument, setUploadingDocument] = useState(false)
const [documentPreview, setDocumentPreview] = useState(null)
  const [calcA, setCalcA] = useState('')
  const [calcB, setCalcB] = useState('')
  const [calcOperator, setCalcOperator] = useState('+')
  const [calcResult, setCalcResult] = useState(null)

  const [engineeringTool, setEngineeringTool] = useState('concrete')
  const [engineeringInputs, setEngineeringInputs] = useState({
    length: '',
    width: '',
    depth: '',
    wallLength: '',
    wallHeight: '',
    brickLength: '0.19',
    brickHeight: '0.09',
    diameter: '',
    steelLength: ''
  })
  const [engineeringResult, setEngineeringResult] = useState(null)

  // Engineering Design Studio: lightweight 2D drafting workspace.
  const [cadShapes, setCadShapes] = useState([])
  const [cadTool, setCadTool] = useState('select')
  const [cadDiscipline, setCadDiscipline] = useState('Architecture')
  const [cadView, setCadView] = useState('2D')
  const [cadDesignName, setCadDesignName] = useState('Untitled Drawing')
  const [cadSelectedId, setCadSelectedId] = useState(null)
  const [cadZoom, setCadZoom] = useState(1)
  const [cadUndoStack, setCadUndoStack] = useState([])
  const [cadRedoStack, setCadRedoStack] = useState([])
  const [cadSaving, setCadSaving] = useState(false)
  const [cadPointer, setCadPointer] = useState(null)
  const [cadProjectId, setCadProjectId] = useState('')
  const [cadGridVisible, setCadGridVisible] = useState(true)
  const [cadScale, setCadScale] = useState('1:100')

  const [searchQuery, setSearchQuery] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [debugStatus, setDebugStatus] = useState('App started')
  const [submitting, setSubmitting] = useState(false)
  const [saving, setSaving] = useState(false)

const [aiMessages, setAiMessages] = useState([])
const [aiInput, setAiInput] = useState('')
const [aiLoading, setAiLoading] = useState(false)
const [aiError, setAiError] = useState('')
const [workspaceRecords, setWorkspaceRecords] = useState([])
const [recordsLoading, setRecordsLoading] = useState(false)
const [recordSaving, setRecordSaving] = useState(false)
const [recordEditingId, setRecordEditingId] = useState(null)
const [recordSearch, setRecordSearch] = useState('')
const [recordForm, setRecordForm] = useState({
  name: '', worker_id: '', role: '', project: '', status: 'Present', date: '',
  due_date: '', quantity: '', unit: '', amount: '', contact: '',
  category: '', assigned_to: '', location: '', notes: '', transaction_type: 'Opening Stock', unit_cost: '', reorder_level: '', wage_basis: 'Daily',
  wage_rate: '', working_days: '26', days_worked: '', hours_worked: '', overtime_hours: '', overtime_rate: '',
  advance: '', deductions: '', salary_period: '', period_start: '', period_end: ''
})


  const selectedConstruction = constructionTypes.find(
    (item) => item.name === projectForm.project_type
  )
  const availableCategories = selectedConstruction?.categories || []
  const availableActivities = getActivitiesForCategory(projectForm.work_category)
  const formHasActivities = projectForm.work_activities.length > 0

  const calculatedFormProgress = formHasActivities
    ? calculateActivityProgress(
        projectForm.work_activities,
        projectForm.work_activity_status
      )
    : Number(projectForm.progress) || 0

  const calculatedFormStatus = formHasActivities
    ? getProjectStatus({
        ...projectForm,
        progress: calculatedFormProgress
      })
    : projectForm.status
    console.log('BUILDSPhERE PAGE SCRIPT STARTED', Date.now())

  useEffect(() => {
    let mounted = true
    let initCount = 0

    try {
      initCount = Number(sessionStorage.getItem('bsf-init-count') || '0') + 1
      sessionStorage.setItem('bsf-init-count', String(initCount))
    } catch (storageError) {
      console.warn('Could not access sessionStorage:', storageError)
      initCount = 1
    }

    setDebugStatus(`App initialized: ${initCount}`)

    async function initialize() {
      const { data, error } = await supabase.auth.getSession()
      if (!mounted) return
      if (error) setError(error.message)
      setSession(data?.session ?? null)
      setDebugStatus(`Session loaded · App initialized: ${initCount}`)
      setLoading(false)
    }

    initialize()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      console.log('AUTH EVENT:', _event, newSession?.user?.id)
      if (mounted) setSession(newSession)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function fetchWorkspaceRecords() {
      if (!session?.user?.id) {
        setWorkspaceRecords([])
        return
      }
      setRecordsLoading(true)
      const { data, error } = await supabase
        .from('workspace_records')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
      if (!cancelled) {
        if (error) {
          console.error('Workspace records load failed:', error)
          setError('Could not load operations data. Run the supplied Supabase SQL and try again.')
        } else {
          setWorkspaceRecords(data || [])
        }
        setRecordsLoading(false)
      }
    }
    fetchWorkspaceRecords()
    return () => { cancelled = true }
  }, [session?.user?.id])

  // Re-check the native file input when Android Chrome returns from its picker.
  useEffect(() => {
    let focusCheckTimer

    const checkForSelectedFile = () => {
      window.clearTimeout(focusCheckTimer)
      focusCheckTimer = window.setTimeout(() => {
        const file = fileInputRef.current?.files?.[0]
        if (file) {
          setSelectedFile(file)
          setError('')
          setMessage(`File selected successfully: ${file.name}`)
          setDebugStatus(`File picker returned: ${file.name}`)
        } else if (activeQuickAction === 'Upload Document' || activeQuickAction === 'Documents') {
          setDebugStatus('Returned from file picker · no file was provided by the browser')
        }
      }, 350)
    }

    window.addEventListener('focus', checkForSelectedFile)
    document.addEventListener('visibilitychange', checkForSelectedFile)

    return () => {
      window.clearTimeout(focusCheckTimer)
      window.removeEventListener('focus', checkForSelectedFile)
      document.removeEventListener('visibilitychange', checkForSelectedFile)
    }
  }, [activeQuickAction])

  useEffect(() => {
    if (!session?.user) {
      setProfile(null)
      setProjects([])
      setTasks([])
      setLoadingProjects(false)
      setLoadingTasks(false)
      return
    }

    let active = true

    async function loadUserData() {
      setLoading(true)
      setLoadingProjects(true)
      setLoadingTasks(true)
      setError('')
      await loadCalculationHistory(session.user.id)

      const [profileResult, workspaceResult, projectsResult, tasksResult] =
        await Promise.all([
          supabase.from('profiles')
            .select('full_name, profession')
            .eq('id', session.user.id)
            .maybeSingle(),

          supabase.from('workspace_settings')
            .select('workspace_name, theme, widgets')
            .eq('user_id', session.user.id)
            .maybeSingle(),

          supabase.from('projects')
            .select('*')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false }),

          supabase.from('project_tasks')
            .select('*')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false })
        ])

      if (!active) return

      if (profileResult.error) {
        setError('Profile loading error: ' + profileResult.error.message)
      } else {
        setProfile(profileResult.data)
      }

      if (workspaceResult.error) {
        setError('Workspace loading error: ' + workspaceResult.error.message)
      } else if (workspaceResult.data) {
        const data = workspaceResult.data
        setWorkspaceName(data.workspace_name || 'My Workspace')
        setTheme(data.theme || 'light')
        setWidgets(Array.isArray(data.widgets) ? data.widgets : defaultWidgets)
      } else {
        const initialSettings = {
          user_id: session.user.id,
          workspace_name: 'My Workspace',
          theme: 'light',
          widgets: defaultWidgets
        }

        const { data, error } = await supabase
          .from('workspace_settings')
          .upsert(initialSettings, { onConflict: 'user_id' })
          .select('workspace_name, theme, widgets')
          .single()

        if (!active) return

        if (error) {
          setError('Could not create workspace: ' + error.message)
        } else {
          setWorkspaceName(data.workspace_name)
          setTheme(data.theme)
          setWidgets(data.widgets)
        }
      }

      if (projectsResult.error) {
        setError('Projects loading error: ' + projectsResult.error.message)
      } else {
        setProjects(projectsResult.data || [])
      }

      if (tasksResult.error) {
        setError('Tasks loading error: ' + tasksResult.error.message)
      } else {
        setTasks(tasksResult.data || [])
      }
      await loadDocuments(
  session.user.id,
  projectsResult.data || []
)

if (!active) return

      if (active) {
        setLoadingProjects(false)
        setLoadingTasks(false)
        setLoading(false)
      }
    }

    loadUserData()

    return () => {
      active = false
    }
  }, [session])

  function clearMessages() {
    setMessage('')
    setError('')
  }
  async function loadDocuments(userId, userProjects = projects) {
  if (!userId) return

  setLoadingDocuments(true)

  try {
    const folders = [
      { id: 'general', name: 'General Documents' },
      ...userProjects.map((project) => ({
        id: project.id,
        name: project.name
      }))
    ]

    const results = await Promise.all(
      folders.map(async (folder) => {
        const folderPath = `${userId}/${folder.id}`

        const { data, error } = await supabase.storage
          .from('engineering-documents')
          .list(folderPath, {
            limit: 100,
            sortBy: {
              column: 'created_at',
              order: 'desc'
            }
          })

        if (error) {
          throw error
        }

        return (data || [])
          .filter((file) => file.id)
          .map((file) => ({
            ...file,
            path: `${folderPath}/${file.name}`,
            projectName: folder.name
          }))
      })
    )

    setDocuments(results.flat())
  } catch (err) {
    setError('Could not load documents: ' + err.message)
  } finally {
    setLoadingDocuments(false)
  }
}

function handleDocumentFileChange(event) {
  const input = event.currentTarget
  const file = input.files?.[0]

  console.log('FILE INPUT CHANGE EVENT FIRED')
  console.log('SELECTED FILE:', file)

  setDebugStatus(
    file
      ? `CHANGE EVENT WORKED: ${file.name}`
      : 'CHANGE EVENT FIRED BUT NO FILE'
  )

  if (!file) return

  setSelectedFile(file)
  setError('')
  setMessage(`File selected successfully: ${file.name}`)
}

async function uploadDocument() {
  if (!session?.user) {
    setError('Please log in first.')
    return
  }

  if (!selectedFile) {
    setError('Please select a document.')
    return
  }

  if (selectedFile.size > 20 * 1024 * 1024) {
    setError('File size must not exceed 20 MB.')
    return
  }

  clearMessages()
  setUploadingDocument(true)

  try {
    const safeName = selectedFile.name.replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    )

    const filePath =
      `${session.user.id}/${documentProjectId}/${Date.now()}-${safeName}`

    const { error } = await supabase.storage
      .from('engineering-documents')
      .upload(filePath, selectedFile, {
        upsert: false,
        contentType: selectedFile.type || 'application/octet-stream'
      })

    if (error) throw error

    setSelectedFile(null)

    const fileInput = document.getElementById('engineering-document-input')
    if (fileInput) fileInput.value = ''

    await loadDocuments(
      session.user.id,
      projects
    )

    setMessage('Document uploaded successfully!')
  } catch (err) {
    setError('Document upload failed: ' + err.message)
  } finally {
    setUploadingDocument(false)
  }
}

async function previewDocument(document) {
  clearMessages()

  const { data, error } = await supabase.storage
    .from('engineering-documents')
    .createSignedUrl(document.path, 300)

  if (error) {
    setError('Could not preview document: ' + error.message)
    return
  }

  setDocumentPreview({
    name: document.name,
    url: data.signedUrl
  })
}

async function downloadDocument(document) {
  clearMessages()

  const { data, error } = await supabase.storage
    .from('engineering-documents')
    .createSignedUrl(document.path, 300, {
      download: document.name
    })

  if (error) {
    setError('Could not download document: ' + error.message)
    return
  }

  const link = window.document.createElement('a')
  link.href = data.signedUrl
  link.download = document.name
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.click()
}

async function deleteDocument(document) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${document.name}"?`
  )

  if (!confirmed) return

  clearMessages()

  const { error } = await supabase.storage
    .from('engineering-documents')
    .remove([document.path])

  if (error) {
    setError('Could not delete document: ' + error.message)
    return
  }

  setDocuments((previous) =>
    previous.filter((item) => item.path !== document.path)
  )

  if (documentPreview?.name === document.name) {
    setDocumentPreview(null)
  }

  setMessage('Document deleted successfully!')
}

  async function handleSubmit(event) {
    event.preventDefault()
    clearMessages()

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (mode === 'signup' && !profession) {
      setError('Please select your profession.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setSubmitting(true)

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              profession
            },
            emailRedirectTo: window.location.origin
          }
        })

        if (error) throw error

        if (data.session) {
          setMessage('Account created successfully!')
        } else {
          setMessage(
            'Account created! Check your email and verify your address before logging in.'
          )
          setMode('login')
          setPassword('')
          setConfirmPassword('')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })
        if (error) throw error
        setMessage('Login successful!')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  async function saveWorkspace(changes = {}) {
    if (!session?.user) return

    setSaving(true)
    clearMessages()

    const updated = {
      user_id: session.user.id,
      workspace_name: changes.workspace_name ?? workspaceName,
      theme: changes.theme ?? theme,
      widgets: changes.widgets ?? widgets,
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('workspace_settings')
      .upsert(updated, { onConflict: 'user_id' })

    if (error) {
      setError('Could not save workspace: ' + error.message)
    } else {
      setWorkspaceName(updated.workspace_name)
      setTheme(updated.theme)
      setWidgets(updated.widgets)
      setMessage('Your workspace settings have been saved.')
    }

    setSaving(false)
  }


  async function saveSettings() {
    if (!session?.user) {
      setError('Please log in to save your settings.')
      return
    }

    const trimmedName = settingsFullName.trim()

    if (!trimmedName) {
      setError('Please enter your full name.')
      return
    }

    if (!settingsProfession) {
      setError('Please select your profession.')
      return
    }

    if (!workspaceName.trim()) {
      setError('Please enter a workspace name.')
      return
    }

    setSaving(true)
    clearMessages()

    try {
      const { data: updatedProfile, error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: trimmedName,
          profession: settingsProfession
        })
        .eq('id', session.user.id)
        .select('full_name, profession')
        .single()

      if (profileError) throw profileError

      setProfile(updatedProfile)
      setFullName(updatedProfile.full_name || '')
      setProfession(updatedProfile.profession || '')

      const updatedWorkspace = {
        user_id: session.user.id,
        workspace_name: workspaceName.trim(),
        theme,
        widgets,
        updated_at: new Date().toISOString()
      }

      const { error: workspaceError } = await supabase
        .from('workspace_settings')
        .upsert(updatedWorkspace, { onConflict: 'user_id' })

      if (workspaceError) throw workspaceError

      setWorkspaceName(updatedWorkspace.workspace_name)
      setMessage('Profile and workspace settings saved successfully.')
    } catch (err) {
      setError('Could not save settings: ' + (err.message || 'Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  function toggleWidget(id) {
    setWidgets((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }
 
async function sendAiMessage(prompt = aiInput) {
  const trimmedMessage = prompt.trim()

  if (!trimmedMessage || aiLoading) return

  if (!session?.user) {
    setAiError('Please log in to use BuildSphere AI.')
    return
  }

  const userMessage = {
    role: 'user',
    content: trimmedMessage
  }

  const updatedMessages = [...aiMessages, userMessage]

  setAiMessages(updatedMessages)
  setAiInput('')
  setAiError('')
  setAiLoading(true)

  try {
    const { data, error: functionError } =
      await supabase.functions.invoke('hyper-api', {
        body: {
          messages: updatedMessages.slice(-20)
        }
      })

    if (functionError) {
      throw new Error(functionError.message)
    }

    if (data?.error) {
      throw new Error(data.error)
    }

    if (!data?.answer) {
      throw new Error('The AI did not return an answer.')
    }

    setAiMessages((previous) => [
      ...previous,
      {
        role: 'assistant',
        content: data.answer
      }
    ])
  } catch (err) {
    setAiError(err.message || 'Could not connect to BuildSphere AI.')
  } finally {
    setAiLoading(false)
  }
}
 
function openModule(title) {
  const moduleActions = {
    'My Projects': 'My Projects',
    'Engineering Tools': 'Engineering Tools',
    'Engineering Design Studio': 'Engineering Design Studio',
    'Documents': 'Documents',
    'AI Assistant': 'AI Assistant',
    'Reports': 'Generate Report',
    'Quick Actions': 'Quick Actions',
    ...Object.fromEntries(operationsModules.map((item) => [item.title, item.title]))
  }

  const action = moduleActions[title]

  if (!action) {
    setMessage(`${title} is coming soon.`)
    return
  }

  openQuickAction(action)
  setRecentItems((previous) =>
    [title, ...previous.filter((item) => item !== title)].slice(0, 5)
  )
}

  function openQuickAction(action) {
    try {
      sessionStorage.setItem('bsf-active-quick-action', action)
      localStorage.setItem('bsf-active-quick-action', action)
    } catch (storageError) {
      console.warn('Could not save the active workspace action:', storageError)
    }
    setActiveQuickAction(action)
    setCalcResult(null)
    setEngineeringResult(null)
    setSelectedFile(null)
    clearMessages()

    if (action === 'New Project') {
      setEditingProject(null)
      setProjectForm(emptyProjectForm)
    }

    if (action === 'My Projects') {
      setProjectSearch('')
      setProjectFilter('All')
      setProjectSort('newest')
    }

    if (action === 'Add New Task') {
      setTaskForm({
        ...emptyTaskForm,
        project_id: projects[0]?.id || ''
      })
    }

    setRecentItems((previous) =>
      [action, ...previous.filter((item) => item !== action)].slice(0, 5)
    )
  }

  function handleProjectField(field, value) {
    setProjectForm((previous) => ({ ...previous, [field]: value }))
  }

  function updateActivityStatus(activity, status) {
    setProjectForm((previous) => ({
      ...previous,
      work_activity_status: {
        ...previous.work_activity_status,
        [activity]: status
      }
    }))
  }

  function getProjectDataFromForm() {
    const activities = projectForm.work_activities || []
    const statuses = projectForm.work_activity_status || {}

    const progress = activities.length
      ? calculateActivityProgress(activities, statuses)
      : Number(projectForm.progress)

    const status = activities.length
      ? getProjectStatus({ ...projectForm, progress })
      : projectForm.status

    return {
      name: projectForm.name.trim(),
      description: projectForm.description.trim(),
      start_date: projectForm.start_date || null,
      due_date: projectForm.due_date || null,
      status,
      progress,
      project_type: projectForm.project_type,
      work_category: projectForm.work_category,
      work_activities: activities,
      work_activity_status: statuses
    }
  }

  async function createProject(event) {
    event.preventDefault()
    clearMessages()

    if (!session?.user || !projectForm.name.trim()) {
      setError('Please enter a project name.')
      return
    }

    if (!projectForm.project_type || !projectForm.work_category) {
      setError('Please select a construction type and work category.')
      return
    }

    if (
      projectForm.start_date &&
      projectForm.due_date &&
      projectForm.due_date < projectForm.start_date
    ) {
      setError('Deadline cannot be earlier than the start date.')
      return
    }

    const projectData = getProjectDataFromForm()

    if (
      !Number.isFinite(projectData.progress) ||
      projectData.progress < 0 ||
      projectData.progress > 100
    ) {
      setError('Progress must be between 0 and 100.')
      return
    }

    setSavingProject(true)

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({ ...projectData, user_id: session.user.id })
        .select('*')
        .single()

      if (error) {
        setError('Could not create project: ' + error.message)
      } else {
        setProjects((previous) => [data, ...previous])
        setProjectForm(emptyProjectForm)
        setMessage('Project created successfully!')
      }
    } catch (err) {
      setError('Could not create project: ' + err.message)
    } finally {
      setSavingProject(false)
    }
  }
  function calculateConcreteVolume() {
  const length = Number(concreteLength)
  const width = Number(concreteWidth)
  const height = Number(concreteHeight)

  if (
    !concreteLength ||
    !concreteWidth ||
    !concreteHeight ||
    length <= 0 ||
    width <= 0 ||
    height <= 0
  ) {
    setConcreteResult('Please enter valid measurements.')
    return
  }

  const volume = length * width * height

  setConcreteResult(`${volume.toFixed(3)} m³`)
}
async function saveCalculation(type, result, details = '', inputs = {}) {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    setMessage('Please log in to save calculations.')
    return
  }

  const savedDetails = JSON.stringify({
    description: details,
    inputs: inputs
  })

  const calculationData = {
    user_id: user.id,
    calculation_type: type,
    result: String(result),
    details: savedDetails
  }

  let error

  if (editingCalculationId) {
    const response = await supabase
      .from('saved_calculations')
      .update(calculationData)
      .eq('id', editingCalculationId)
      .eq('user_id', user.id)

    error = response.error
  } else {
    const response = await supabase
      .from('saved_calculations')
      .insert(calculationData)

    error = response.error
  }

  if (error) {
    setMessage(error.message)
    return
  }

  setMessage(
    editingCalculationId
      ? 'Calculation updated successfully!'
      : 'Calculation saved successfully!'
  )

  setEditingCalculationId(null)
  loadCalculationHistory(user.id)
}
async function loadCalculationHistory(userId) {
  const { data, error } = await supabase
    .from('saved_calculations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    setMessage(error.message)
    return
  }

  setCalculationHistory(
    (data || []).map((item) => {
  let savedDetails = {}

  try {
    savedDetails = JSON.parse(item.details || '{}')
  } catch {
    savedDetails = {
      description: item.details || '',
      inputs: {}
    }
  }

  return {
    id: item.id,
    type: item.calculation_type,
    result: item.result,
    details: savedDetails.description || '',
    inputs: savedDetails.inputs || {},
    date: new Date(item.created_at).toLocaleString()
  }
})
  )
}
async function deleteCalculation(id) {
  const { error } = await supabase
    .from('saved_calculations')
    .delete()
    .eq('id', id)

  if (error) {
    setMessage(error.message)
    return
  }

  setCalculationHistory((previous) =>
    previous.filter((item) => item.id !== id)
  )

  setMessage('Calculation deleted successfully!')
}
function reuseCalculation(item) {
  setEditingCalculationId(null)
  if (!item.inputs || Object.keys(item.inputs).length === 0) {
    setMessage('This older calculation has no saved input values.')
    return
  }

  if (item.type === 'Concrete Volume') {
    setConcreteLength(item.inputs.length || '')
    setConcreteWidth(item.inputs.width || '')
    setConcreteHeight(item.inputs.height || '')
    setConcreteResult(null)
  }

  else if (item.type === 'Brick Quantity') {
    setWallLength(item.inputs.wallLength || '')
    setWallHeight(item.inputs.wallHeight || '')
    setBrickResult(null)
  }

  else if (item.type === 'Steel Weight') {
    setSteelDiameter(item.inputs.steelDiameter || '')
    setSteelLength(item.inputs.steelLength || '')
    setSteelResult(null)
  }

  else if (item.type === 'Concrete Material Estimate') {
    setMaterialConcreteVolume(item.inputs.materialConcreteVolume || '')
    setMaterialMixRatio(item.inputs.materialMixRatio || '1:2:4')
    setMaterialResult(null)
  }

  setMessage('Previous inputs restored. Click Calculate to calculate again.')
}
function editCalculation(item) {
  reuseCalculation(item)
  setEditingCalculationId(item.id)
  setMessage('Edit the input values and click Update Calculation to update this record.')
}
function cancelEdit() {
  setEditingCalculationId(null)
  setMessage('Edit cancelled. Original calculation remains unchanged.')
}
function generateCalculationReport() {
  const doc = new jsPDF()
  const reportCalculations = calculationHistory.filter((item) => {
    const search = calculationSearch.toLowerCase()

    return (
      item.type.toLowerCase().includes(search) ||
      String(item.result).toLowerCase().includes(search) ||
      String(item.details).toLowerCase().includes(search)
    )
  })

  if (reportCalculations.length === 0) {
    setMessage('No calculations available to generate a report.')
    return
  }

  let y = 20

  doc.setFontSize(20)
  doc.text('BuildSphere Flex', 15, y)

  y += 12
  doc.setFontSize(16)
  doc.text('Engineering Calculation Report', 15, y)

  y += 12
  doc.setFontSize(11)
  doc.text(`Project: ${reportProjectName.trim() || 'General Report'}`, 15, y)

  y += 8
  doc.text(`Generated: ${new Date().toLocaleString()}`, 15, y)

  y += 12

  reportCalculations.forEach((item, index) => {
    const details = [
      `Calculator: ${item.type}`,
      `Result: ${item.result}`,
      `Details: ${item.details || 'Not available'}`,
      `Inputs: ${JSON.stringify(item.inputs || {})}`,
      `Saved Date: ${item.date}`
    ]

    const lines = details.flatMap((detail) =>
      doc.splitTextToSize(detail, 175)
    )

    const requiredHeight = lines.length * 7 + 12

    if (y + requiredHeight > 275) {
      doc.addPage()
      y = 20
    }

    doc.setFontSize(12)
    doc.text(`Calculation ${index + 1}`, 15, y)
    y += 8

    doc.setFontSize(10)

    lines.forEach((line) => {
      doc.text(line, 15, y)
      y += 7
    })

    y += 8
  })

  doc.save('BuildSphere-Engineering-Report.pdf')
  setMessage('Engineering report generated successfully!')
}
function calculateBrickQuantity() {
  const length = Number(wallLength)
  const height = Number(wallHeight)

  if (!wallLength || !wallHeight || length <= 0 || height <= 0) {
    setBrickResult('Please enter valid wall measurements.')
    return
  }

  const brickLength = 0.19
  const brickHeight = 0.09
  const mortarThickness = 0.01

  const wallArea = length * height

  const brickFaceArea =
    (brickLength + mortarThickness) *
    (brickHeight + mortarThickness)

  const quantity = Math.ceil((wallArea / brickFaceArea) * 1.10)

  setBrickResult(
    `${quantity} bricks (including 10% wastage)`
  )
}
function calculateSteelWeight() {
  const diameter = Number(steelDiameter)
  const length = Number(steelLength)

  if (
    !steelDiameter ||
    !steelLength ||
    diameter <= 0 ||
    length <= 0
  ) {
    setSteelResult('Please enter valid measurements.')
    return
  }

  const weight = (diameter * diameter / 162) * length

  setSteelResult(`${weight.toFixed(2)} kg`)
}
function calculateConcreteMaterials() {
  const volume = Number(materialConcreteVolume)

  if (!materialConcreteVolume || volume <= 0) {
    setMaterialResult('Please enter a valid concrete volume.')
    return
  }

  const ratioParts = materialMixRatio.split(':').map(Number)

  const totalParts = ratioParts.reduce((sum, part) => sum + part, 0)

  const dryVolume = volume * 1.54

  const cementVolume = (dryVolume * ratioParts[0]) / totalParts
  const sandVolume = (dryVolume * ratioParts[1]) / totalParts
  const aggregateVolume = (dryVolume * ratioParts[2]) / totalParts

  const cementBags = (cementVolume * 1440) / 50

  setMaterialResult({
    cement: `${cementBags.toFixed(2)} bags`,
    sand: `${sandVolume.toFixed(3)} m³`,
    aggregate: `${aggregateVolume.toFixed(3)} m³`
  })
}
  async function updateProject(event) {
    event.preventDefault()
    clearMessages()

    if (!editingProject || !session?.user) return

    if (!projectForm.name.trim()) {
      setError('Please enter a project name.')
      return
    }

    if (!projectForm.project_type || !projectForm.work_category) {
      setError('Please select a construction type and work category.')
      return
    }

    if (
      projectForm.start_date &&
      projectForm.due_date &&
      projectForm.due_date < projectForm.start_date
    ) {
      setError('Deadline cannot be earlier than the start date.')
      return
    }

    const projectData = getProjectDataFromForm()

    if (
      !Number.isFinite(projectData.progress) ||
      projectData.progress < 0 ||
      projectData.progress > 100
    ) {
      setError('Progress must be between 0 and 100.')
      return
    }

    setSavingProject(true)

    try {
      const { data, error } = await supabase
        .from('projects')
        .update({
          ...projectData,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingProject.id)
        .eq('user_id', session.user.id)
        .select('*')
        .single()

      if (error) {
        setError('Could not update project: ' + error.message)
      } else {
        setProjects((previous) =>
          previous.map((project) => project.id === data.id ? data : project)
        )
        setEditingProject(null)
        setProjectForm(emptyProjectForm)
        setMessage('Project updated successfully!')
      }
    } catch (err) {
      setError('Could not update project: ' + err.message)
    } finally {
      setSavingProject(false)
    }
  }

  function startEditingProject(project) {
    clearMessages()
    setEditingProject(project)

    setProjectForm({
      name: project.name || '',
      description: project.description || '',
      start_date: project.start_date || '',
      due_date: project.due_date || '',
      status: project.status || 'Not Started',
      progress: project.progress ?? 0,
      project_type: project.project_type || '',
      work_category: project.work_category || '',
      work_activities: project.work_activities || [],
      work_activity_status: project.work_activity_status || {}
    })

    setActiveQuickAction('New Project')
  }

  function cancelProjectEdit() {
    setEditingProject(null)
    setProjectForm(emptyProjectForm)
    clearMessages()
  }

  async function deleteProject(projectId) {
    if (!window.confirm('Are you sure you want to delete this project?')) return

    clearMessages()

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('user_id', session.user.id)

    if (error) {
      setError('Could not delete project: ' + error.message)
    } else {
      setProjects((previous) => previous.filter((item) => item.id !== projectId))
      setTasks((previous) => previous.filter((item) => item.project_id !== projectId))

      if (editingProject?.id === projectId) cancelProjectEdit()
      setMessage('Project deleted successfully.')
    }
  }

  async function createTask(event) {
    event.preventDefault()
    clearMessages()

    if (!session?.user) return

    if (!taskForm.project_id || !taskForm.title.trim()) {
      setError('Please select a project and enter a task title.')
      return
    }

    setSavingTask(true)

    try {
      const taskData = {
        user_id: session.user.id,
        project_id: taskForm.project_id,
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        priority: taskForm.priority,
        due_date: taskForm.due_date || null
      }

      const { data, error } = await supabase
        .from('project_tasks')
        .insert(taskData)
        .select('*')
        .single()

      if (error) {
        setError('Could not create task: ' + error.message)
      } else {
        setTasks((previous) => [data, ...previous])
        setTaskForm({
          ...emptyTaskForm,
          project_id: taskForm.project_id
        })
        setMessage('Task created successfully!')
      }
    } catch (err) {
      setError('Could not create task: ' + err.message)
    } finally {
      setSavingTask(false)
    }
  }

  async function toggleTaskCompletion(task) {
    clearMessages()

    const { data, error } = await supabase
      .from('project_tasks')
      .update({
        is_completed: !task.is_completed,
        updated_at: new Date().toISOString()
      })
      .eq('id', task.id)
      .eq('user_id', session.user.id)
      .select('*')
      .single()

    if (error) {
      setError('Could not update task: ' + error.message)
    } else {
      setTasks((previous) =>
        previous.map((item) => item.id === data.id ? data : item)
      )
      setMessage(data.is_completed ? 'Task marked as completed!' : 'Task marked as pending.')
    }
  }

  async function editTask(task) {
    const newTitle = window.prompt('Enter updated task title:', task.title)
    if (newTitle === null) return

    if (!newTitle.trim()) {
      setError('Task title cannot be empty.')
      return
    }

    clearMessages()

    const { data, error } = await supabase
      .from('project_tasks')
      .update({
        title: newTitle.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', task.id)
      .eq('user_id', session.user.id)
      .select('*')
      .single()

    if (error) {
      setError('Could not edit task: ' + error.message)
    } else {
      setTasks((previous) =>
        previous.map((item) => item.id === data.id ? data : item)
      )
      setMessage('Task updated successfully!')
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    clearMessages()

    const { error } = await supabase
      .from('project_tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', session.user.id)

    if (error) {
      setError('Could not delete task: ' + error.message)
    } else {
      setTasks((previous) => previous.filter((task) => task.id !== taskId))
      setMessage('Task deleted successfully!')
    }
  }

  function calculate() {
    const a = Number(calcA)
    const b = Number(calcB)

    if (calcA.trim() === '' || calcB.trim() === '') {
      setCalcResult('Enter both numbers.')
      return
    }

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      setCalcResult('Please enter valid numbers.')
      return
    }

    if (calcOperator === '/' && b === 0) {
      setCalcResult('Cannot divide by zero.')
      return
    }

    const operations = {
      '+': a + b,
      '-': a - b,
      '*': a * b,
      '/': a / b
    }

    setCalcResult(String(operations[calcOperator]))
  }

  function updateEngineeringInput(field, value) {
    setEngineeringInputs((previous) => ({
      ...previous,
      [field]: value
    }))
    setEngineeringResult(null)
  }

  
function calculateEngineering() {
  const fields = {
    concrete: ['length', 'width', 'depth'],
    bricks: ['wallLength', 'wallHeight', 'brickLength', 'brickHeight'],
    steel: ['diameter', 'steelLength']
  }

  const requiredFields = fields[engineeringTool]

  if (!requiredFields) {
    setEngineeringResult('Please select a valid calculator.')
    return
  }

  const values = requiredFields.map((field) =>
    Number(engineeringInputs[field])
  )

  if (
    requiredFields.some((field) => engineeringInputs[field].trim() === '') ||
    values.some((value) => !Number.isFinite(value) || value <= 0)
  ) {
    setEngineeringResult(
      'Please enter valid positive numbers in all fields.'
    )
    return
  }

  if (engineeringTool === 'concrete') {
    const [length, width, depth] = values
    const volume = length * width * depth

    if (!Number.isFinite(volume)) {
      setEngineeringResult('Measurements are too large. Please check your values.')
      return
    }

    setEngineeringResult(
      `Concrete volume: ${volume.toFixed(3)} m³`
    )
  }

  if (engineeringTool === 'bricks') {
    const [wallLength, wallHeight, brickLength, brickHeight] = values

    const wallArea = wallLength * wallHeight
    const brickArea = brickLength * brickHeight
    const quantity = Math.ceil((wallArea / brickArea) * 1.1)

    if (!Number.isSafeInteger(quantity)) {
      setEngineeringResult('Measurements are too large. Please check your values.')
      return
    }

    setEngineeringResult(
      `Estimated bricks: ${quantity.toLocaleString('en-IN')} bricks (including 10% allowance).`
    )
  }

  if (engineeringTool === 'steel') {
    const [diameter, steelLength] = values

    const weightPerMetre = (diameter ** 2) / 162
    const totalWeight = weightPerMetre * steelLength

    if (!Number.isFinite(totalWeight)) {
      setEngineeringResult('Measurements are too large. Please check your values.')
      return
    }

    setEngineeringResult(
      `Estimated steel weight: ${totalWeight.toFixed(2)} kg`
    )
  }
}



  function updateCadShapes(nextShapes) {
    setCadUndoStack((previous) => [...previous, cadShapes].slice(-50))
    setCadRedoStack([])
    setCadShapes(nextShapes)
  }

  function addCadShape(tool, x, y) {
    const id = `cad-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const base = { id, type: tool, x, y, stroke: '#1d4ed8', strokeWidth: 2, fill: 'none' }
    let shape = base
    if (tool === 'line' || tool === 'wall') shape = { ...base, x2: x + (tool === 'wall' ? 150 : 110), y2: y + (tool === 'wall' ? 0 : 70), stroke: tool === 'wall' ? '#334155' : base.stroke, strokeWidth: tool === 'wall' ? 8 : 2 }
    if (tool === 'rectangle') shape = { ...base, width: 150, height: 95 }
    if (tool === 'circle') shape = { ...base, r: 42 }
    if (tool === 'dimension') shape = { ...base, type: 'dimension', x2: x + 120, y2: y, label: '1200 mm', stroke: '#d97706' }
    if (tool === 'column') shape = { ...base, type: 'rectangle', width: 28, height: 28, fill: '#cbd5e1', label: 'Column' }
    if (tool === 'beam') shape = { ...base, type: 'line', x2: x + 140, y2: y, stroke: '#475569', strokeWidth: 7, label: 'Beam' }
    if (tool === 'electrical') shape = { ...base, type: 'symbol', symbol: 'electrical', label: 'DB' }
    if (tool === 'light') shape = { ...base, type: 'symbol', symbol: 'light', label: 'L' }
    if (tool === 'plumbing') shape = { ...base, type: 'symbol', symbol: 'plumbing', label: 'P' }
    if (tool === 'hvac') shape = { ...base, type: 'symbol', symbol: 'hvac', label: 'AHU' }
    if (tool === 'door') shape = { ...base, type: 'symbol', symbol: 'door', label: 'D' }
    if (tool === 'window') shape = { ...base, type: 'symbol', symbol: 'window', label: 'W' }
    if (tool === 'room') shape = { ...base, type: 'rectangle', width: 180, height: 120, stroke: '#0f766e', label: 'Room' }
    if (tool === 'slab') shape = { ...base, type: 'rectangle', width: 180, height: 120, fill: '#e2e8f0', stroke: '#64748b', label: 'Slab' }
    if (tool === 'footing') shape = { ...base, type: 'rectangle', width: 70, height: 70, fill: '#cbd5e1', stroke: '#475569', label: 'Footing' }
    if (tool === 'rebar') shape = { ...base, type: 'line', x2: x + 130, y2: y, stroke: '#b45309', strokeWidth: 3, label: 'Rebar (concept)' }
    if (tool === 'socket') shape = { ...base, type: 'symbol', symbol: 'socket', label: 'SO' }
    if (tool === 'switch') shape = { ...base, type: 'symbol', symbol: 'switch', label: 'S' }
    if (tool === 'vent') shape = { ...base, type: 'symbol', symbol: 'vent', label: 'V' }
    if (tool === 'duct') shape = { ...base, type: 'rectangle', width: 130, height: 24, fill: '#dbeafe', stroke: '#2563eb', label: 'Duct' }
    if (tool === 'drain') shape = { ...base, type: 'symbol', symbol: 'drain', label: 'FD' }
    if (tool === 'valve') shape = { ...base, type: 'symbol', symbol: 'valve', label: 'VLV' }
    updateCadShapes([...cadShapes, shape])
    setCadSelectedId(id)
  }

  function handleCadCanvasClick(event) {
    if (cadTool === 'select') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / cadZoom
    const y = (event.clientY - bounds.top) / cadZoom
    addCadShape(cadTool, x, y)
  }

  function undoCad() {
    if (!cadUndoStack.length) return
    const previous = cadUndoStack[cadUndoStack.length - 1]
    setCadRedoStack((stack) => [...stack, cadShapes])
    setCadShapes(previous)
    setCadUndoStack((stack) => stack.slice(0, -1))
    setCadSelectedId(null)
  }

  function redoCad() {
    if (!cadRedoStack.length) return
    const next = cadRedoStack[cadRedoStack.length - 1]
    setCadUndoStack((stack) => [...stack, cadShapes])
    setCadShapes(next)
    setCadRedoStack((stack) => stack.slice(0, -1))
  }

  function moveCadSelection(dx, dy) {
    if (!cadSelectedId) return
    updateCadShapes(cadShapes.map((shape) => shape.id === cadSelectedId ? {
      ...shape, x: shape.x + dx, y: shape.y + dy,
      ...(shape.x2 !== undefined ? { x2: shape.x2 + dx, y2: shape.y2 + dy } : {})
    } : shape))
  }

  function deleteCadSelection() {
    if (!cadSelectedId) return
    updateCadShapes(cadShapes.filter((shape) => shape.id !== cadSelectedId))
    setCadSelectedId(null)
  }

  function exportCadSvg() {
    const svg = document.getElementById('buildsphere-cad-canvas')
    if (!svg) return
    const clone = svg.cloneNode(true)
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    const source = new XMLSerializer().serializeToString(clone)
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(cadDesignName || 'drawing').replace(/[^a-z0-9-_]/gi, '-')}.svg`
    link.click()
    URL.revokeObjectURL(url)
  }

  function exportCadDxf() {
    const entities = cadShapes.map((shape) => {
      if (shape.type === 'line' || shape.type === 'wall' || shape.type === 'dimension') {
        return `0\nLINE\n8\n${cadDiscipline.toUpperCase()}\n10\n${shape.x}\n20\n${shape.y}\n11\n${shape.x2}\n21\n${shape.y2}\n`
      }
      if (shape.type === 'circle') return `0\nCIRCLE\n8\n${cadDiscipline.toUpperCase()}\n10\n${shape.x}\n20\n${shape.y}\n40\n${shape.r}\n`
      if (shape.type === 'rectangle') {
        return `0\nLWPOLYLINE\n8\n${cadDiscipline.toUpperCase()}\n90\n4\n70\n1\n10\n${shape.x}\n20\n${shape.y}\n10\n${shape.x + shape.width}\n20\n${shape.y}\n10\n${shape.x + shape.width}\n20\n${shape.y + shape.height}\n10\n${shape.x}\n20\n${shape.y + shape.height}\n`
      }
      return ''
    }).join('')
    const content = `0\nSECTION\n2\nHEADER\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${entities}0\nENDSEC\n0\nEOF\n`
    const blob = new Blob([content], { type: 'application/dxf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(cadDesignName || 'drawing').replace(/[^a-z0-9-_]/gi, '-')}.dxf`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function saveCadDesign() {
    if (!session?.user?.id) {
      setError('Please log in to save this drawing.')
      return
    }
    if (!cadDesignName.trim()) {
      setError('Enter a drawing name before saving.')
      return
    }
    setCadSaving(true)
    clearMessages()
    const payload = {
      user_id: session.user.id,
      record_type: 'design_studio',
      title: cadDesignName.trim(),
      data: { discipline: cadDiscipline, shapes: cadShapes, view: cadView, project_id: cadProjectId || null, scale: cadScale, grid_visible: cadGridVisible, updated_at: new Date().toISOString() }
    }
    const existing = workspaceRecords.find((record) => record.record_type === 'design_studio' && record.title === cadDesignName.trim())
    const response = existing
      ? await supabase.from('workspace_records').update({ title: payload.title, data: payload.data, updated_at: new Date().toISOString() }).eq('id', existing.id).eq('user_id', session.user.id).select('*').single()
      : await supabase.from('workspace_records').insert(payload).select('*').single()
    if (response.error) {
      setError(`Could not save drawing: ${response.error.message}`)
    } else {
      setWorkspaceRecords((previous) => existing ? previous.map((item) => item.id === existing.id ? response.data : item) : [response.data, ...previous])
      setMessage('Drawing saved to your BuildSphere workspace.')
    }
    setCadSaving(false)
  }

  function openCadDesign(record) {
    setCadDesignName(record.title || 'Untitled Drawing')
    setCadShapes(Array.isArray(record.data?.shapes) ? record.data.shapes : [])
    setCadDiscipline(record.data?.discipline || 'Architecture')
    setCadView(record.data?.view || '2D')
    setCadProjectId(record.data?.project_id || '')
    setCadScale(record.data?.scale || '1:100')
    setCadGridVisible(record.data?.grid_visible !== false)
    setCadSelectedId(null)
    setCadUndoStack([])
    setCadRedoStack([])
    clearMessages()
  }

  function updateRecordField(field, value) {
    setRecordForm((previous) => ({ ...previous, [field]: value }))
  }

  function resetRecordForm() {
    setRecordEditingId(null)
    setRecordForm({
      name: '', worker_id: '', role: '', project: '', status: activeQuickAction === 'Workers & Payroll' ? 'Active' : activeQuickAction === 'Attendance' ? 'Present' : 'Pending', date: '',
      due_date: '', quantity: '', unit: '', amount: '', contact: '',
      category: '', assigned_to: '', location: '', notes: '', transaction_type: 'Opening Stock', unit_cost: '', reorder_level: '', wage_basis: 'Daily',
      wage_rate: '', days_worked: '', overtime_hours: '', overtime_rate: '',
      advance: '', deductions: '', salary_period: '', working_days: '26', hours_worked: '',
      period_start: '', period_end: ''
    })
  }

  async function saveWorkspaceRecord(event) {
    event.preventDefault()
    if (!session?.user?.id) {
      setError('Please log in again to save this record.')
      return
    }
    const module = operationsModules.find((item) => item.title === activeQuickAction)
    if (!module) return
    if (!recordForm.name.trim()) {
      setError(module.id === 'attendance' ? 'Please select a worker before saving attendance.' : 'Please enter a name or record title.')
      return
    }
    if (module.id === 'workers' && Number(recordForm.wage_rate) < 0) {
      setError('Wage rate cannot be negative.')
      return
    }
    if (module.id === 'materials') {
      const quantity = Number(recordForm.quantity)
      if (!recordForm.date) {
        setError('Please select the material transaction date.')
        return
      }
      if (!Number.isFinite(quantity) || quantity <= 0) {
        setError('Enter a material quantity greater than zero.')
        return
      }
      if (!recordForm.unit) {
        setError('Please enter the material unit (for example kg, bag, m³ or piece).')
        return
      }
      const matchingRows = workspaceRecords.filter((item) => item.record_type === 'materials' && item.id !== recordEditingId && (item.title || '').trim().toLowerCase() === recordForm.name.trim().toLowerCase() && (item.data?.project || '') === recordForm.project)
      const existingUnits = matchingRows.find((item) => item.data?.unit)?.data?.unit
      if (existingUnits && existingUnits !== recordForm.unit) {
        setError(`This material is already tracked in ${existingUnits}. Use the same unit for consistent stock totals.`)
        return
      }
      const available = matchingRows.reduce((total, item) => total + (item.data?.transaction_type === 'Issue' ? -Number(item.data?.quantity || 0) : Number(item.data?.quantity || 0)), 0)
      const resultingStock = available + (recordForm.transaction_type === 'Issue' ? -quantity : quantity)
      if (resultingStock < 0) {
        setError(`Insufficient stock. Available ${available.toLocaleString()} ${recordForm.unit}; this transaction would make stock negative.`)
        return
      }
    }
    if (module.id === 'suppliers') {
      if (!recordForm.contact.trim()) {
        setError('Enter a supplier phone number or contact detail.')
        return
      }
      if (recordForm.quantity !== '' && Number(recordForm.quantity) < 0) {
        setError('Purchase quantity cannot be negative.')
        return
      }
    }
    if (module.id === 'site_diary' && !recordForm.date) {
      setError('Select the site diary report date.')
      return
    }
    if (module.id === 'attendance') {
      if (!recordForm.date) {
        setError('Please select the attendance date.')
        return
      }
      const duplicate = workspaceRecords.some((item) => item.record_type === 'attendance' && item.id !== recordEditingId && item.data?.worker_id === recordForm.worker_id && item.data?.date === recordForm.date)
      if (duplicate) {
        setError('Attendance for this worker and date already exists. Edit the saved attendance record instead.')
        return
      }
    }
    if (['invoices','quotations','expenses'].includes(module.id) && Number(recordForm.amount || 0) < 0) {
      setError('Amounts cannot be negative.')
      return
    }
    if (['invoices','quotations'].includes(module.id) && Number(recordForm.tax_percent || 0) > 100) {
      setError('Tax percentage must be between 0 and 100.')
      return
    }
    if (module.id === 'invoices' && Number(recordForm.paid_amount || 0) > Number(recordForm.total_amount || (Number(recordForm.amount || 0) + Number(recordForm.amount || 0) * Number(recordForm.tax_percent || 0) / 100))) {
      setError('Amount paid cannot exceed the invoice total.')
      return
    }
    if (module.id === 'schedule' && Number(recordForm.progress_percent || 0) > 100) {
      setError('Progress cannot be greater than 100%.')
      return
    }
    if (module.id === 'learning' && Number(recordForm.progress_percent || 0) > 100) {
      setError('Learning progress cannot be greater than 100%.')
      return
    }
    if (module.id === 'quality' && recordForm.result === 'Fail' && !(recordForm.corrective_actions || '').trim()) {
      setError('Add corrective actions for a failed quality inspection.')
      return
    }
    if (module.id === 'safety' && ['Critical','High'].includes(recordForm.risk_level) && !(recordForm.corrective_actions || '').trim()) {
      setError('Add immediate corrective actions for a high or critical safety risk.')
      return
    }
    if (module.id === 'bim' && recordForm.due_date && recordForm.date && recordForm.due_date < recordForm.date) {
      setError('The drawing due date cannot be earlier than its record date.')
      return
    }
    setRecordSaving(true)
    clearMessages()
    const payload = {
      user_id: session.user.id,
      record_type: module.id,
      title: recordForm.name.trim(),
      project_id: projects.find((p) => p.name === recordForm.project)?.id || null,
      data: {
        ...recordForm,
        worker_id: module.id === 'workers' && !recordForm.worker_id.trim() ? `WRK-${Date.now().toString().slice(-7)}` : recordForm.worker_id.trim(),
        supplier_id: module.id === 'suppliers' && !recordForm.supplier_id?.trim() ? `SUP-${Date.now().toString().slice(-7)}` : recordForm.supplier_id,
        client_id: module.id === 'clients' && !recordForm.client_id?.trim() ? `CL-${Date.now().toString().slice(-7)}` : recordForm.client_id,
        equipment_id: module.id === 'equipment' && !recordForm.equipment_id?.trim() ? `EQ-${Date.now().toString().slice(-7)}` : recordForm.equipment_id,
        ncr_number: module.id === 'quality' && recordForm.result === 'Fail' && !recordForm.ncr_number?.trim() ? `NCR-${Date.now().toString().slice(-7)}` : recordForm.ncr_number,
        incident_reference: module.id === 'safety' && ['Incident','Near Miss'].includes(recordForm.safety_type) && !recordForm.incident_reference?.trim() ? `SAFE-${Date.now().toString().slice(-7)}` : recordForm.incident_reference,
        amount: recordForm.amount === '' ? (['suppliers','quotations'].includes(module.id) && recordForm.quantity !== '' && recordForm.unit_cost !== '' ? Number(recordForm.quantity) * Number(recordForm.unit_cost) : null) : Number(recordForm.amount),
        tax_amount: ['invoices','quotations'].includes(module.id) ? Number(recordForm.tax_amount || (Number(recordForm.amount || 0) * Number(recordForm.tax_percent || 0) / 100)) : (recordForm.tax_amount === '' ? null : Number(recordForm.tax_amount)),
        total_amount: ['invoices','quotations'].includes(module.id) ? (recordForm.total_amount === '' || recordForm.total_amount == null ? Number(recordForm.amount || 0) + Number(recordForm.tax_amount || (Number(recordForm.amount || 0) * Number(recordForm.tax_percent || 0) / 100)) : Number(recordForm.total_amount)) : (recordForm.total_amount === '' ? null : Number(recordForm.total_amount)),
        paid_amount: module.id === 'invoices' ? Number(recordForm.paid_amount || 0) : (recordForm.paid_amount === '' ? null : Number(recordForm.paid_amount)),
        balance_amount: module.id === 'invoices' ? Math.max(0, (recordForm.total_amount === '' || recordForm.total_amount == null ? Number(recordForm.amount || 0) + Number(recordForm.tax_amount || (Number(recordForm.amount || 0) * Number(recordForm.tax_percent || 0) / 100)) : Number(recordForm.total_amount)) - Number(recordForm.paid_amount || 0)) : (recordForm.balance_amount === '' ? null : Number(recordForm.balance_amount)),
        quantity: recordForm.quantity === '' ? null : Number(recordForm.quantity),
        unit_cost: recordForm.unit_cost === '' ? null : Number(recordForm.unit_cost),
        reorder_level: recordForm.reorder_level === '' ? 0 : Number(recordForm.reorder_level)
      },
      updated_at: new Date().toISOString()
    }
    try {
      let result
      if (recordEditingId) {
        result = await supabase.from('workspace_records')
          .update(payload).eq('id', recordEditingId).eq('user_id', session.user.id).select().single()
      } else {
        result = await supabase.from('workspace_records')
          .insert(payload).select().single()
      }
      if (result.error) throw result.error
      setWorkspaceRecords((previous) => recordEditingId
        ? previous.map((item) => item.id === recordEditingId ? result.data : item)
        : [result.data, ...previous])
      resetRecordForm()
      setMessage(`${module.title} record saved successfully.`)
    } catch (err) {
      setError(`Could not save record: ${err.message}`)
    } finally {
      setRecordSaving(false)
    }
  }

  function editWorkspaceRecord(record) {
    const data = record.data || {}
    setRecordEditingId(record.id)
    setRecordForm({
      ...data,
      name: data.name || record.title || '', worker_id: data.worker_id || (record.record_type === 'workers' ? record.id : ''),
      role: data.role || '', project: data.project || '',
      status: data.status || (activeQuickAction === 'Workers & Payroll' ? 'Active' : 'Pending'), date: data.date || '',
      due_date: data.due_date || '', quantity: data.quantity ?? '',
      unit: data.unit || '', amount: data.amount ?? '',
      contact: data.contact || '', category: data.category || '',
      transaction_type: data.transaction_type || 'Opening Stock', unit_cost: data.unit_cost ?? '', reorder_level: data.reorder_level ?? '',
      assigned_to: data.assigned_to || '', location: data.location || '',
      notes: data.notes || '', wage_basis: data.wage_basis || 'Daily',
      wage_rate: data.wage_rate ?? '', days_worked: data.days_worked ?? '',
      overtime_hours: data.overtime_hours ?? '', overtime_rate: data.overtime_rate ?? '',
      working_days: data.working_days ?? '26', hours_worked: data.hours_worked ?? '',
      advance: data.advance ?? '', deductions: data.deductions ?? '',
      salary_period: data.salary_period || '', period_start: data.period_start || '', period_end: data.period_end || ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteWorkspaceRecord(record) {
    if (!window.confirm(`Delete "${record.title}"? This cannot be undone.`)) return
    const { error } = await supabase.from('workspace_records')
      .delete().eq('id', record.id).eq('user_id', session.user.id)
    if (error) {
      setError(`Could not delete record: ${error.message}`)
      return
    }
    setWorkspaceRecords((previous) => previous.filter((item) => item.id !== record.id))
    if (recordEditingId === record.id) resetRecordForm()
    setMessage('Record deleted.')
  }

  function downloadPayrollSummary() {
    const workers = workspaceRecords.filter((item) => item.record_type === 'workers')
    if (!workers.length) {
      setError('Add at least one worker before downloading a payroll summary.')
      return
    }
    const pdf = new jsPDF({ orientation: 'landscape' })
    pdf.setFontSize(18)
    pdf.text('BuildSphere Flex - Payroll Summary', 14, 18)
    pdf.setFontSize(9)
    pdf.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 25)
    let y = 36
    const headers = ['Worker', 'Worker ID', 'Wage type', 'Days', 'Base pay', 'Overtime', 'Advance', 'Deductions', 'Net pay']
    const widths = [48, 27, 22, 14, 27, 25, 25, 25, 27]
    let x = 14
    pdf.setFont(undefined, 'bold')
    headers.forEach((header, index) => { pdf.text(header, x, y); x += widths[index] })
    y += 7
    pdf.setFont(undefined, 'normal')
    workers.forEach((worker) => {
      const attendance = getAttendanceSummary(workspaceRecords, worker.data?.worker_id || worker.id, worker.title, worker.data?.period_start, worker.data?.period_end)
      const payroll = calculateWorkerPayroll(attendance.entries.length ? { ...worker.data, days_worked: attendance.daysWorked, hours_worked: attendance.hoursWorked, overtime_hours: attendance.overtimeHours } : worker.data)
      const row = [worker.title, worker.data?.worker_id || worker.id.slice(0, 8), worker.data?.wage_basis || 'Daily', String(payroll.daysWorked), payroll.basePay.toFixed(2), payroll.overtimePay.toFixed(2), payroll.advance.toFixed(2), payroll.deductions.toFixed(2), payroll.netPay.toFixed(2)]
      x = 14
      row.forEach((value, index) => { pdf.text(String(value).slice(0, 28), x, y); x += widths[index] })
      y += 7
      if (y > 185) { pdf.addPage(); y = 20 }
    })
    pdf.save('BuildSphere-Flex-Payroll-Summary.pdf')
    setMessage('Payroll summary downloaded.')
  }

  function downloadOperationsCsv(module, records) {
    if (!records.length) {
      setError(`There are no ${module.title.toLowerCase()} records to export.`)
      return
    }
    const columns = [...new Set(['title', ...module.fields])]
    const escapeCsv = (value) => {
      const text = value == null ? '' : String(value)
      return `"${text.replace(/"/g, '""')}"`
    }
    const rows = [columns.map(escapeCsv).join(',')]
    records.forEach((record) => {
      rows.push(columns.map((key) => escapeCsv(key === 'title' ? record.title : record.data?.[key])).join(','))
    })
    const blob = new Blob([`\uFEFF${rows.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `BuildSphere-${module.id}-register.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setMessage(`${module.title} CSV exported successfully.`)
  }

  async function handleLogout() {
    clearMessages()
    const { error } = await supabase.auth.signOut()

    if (error) {
      setError(error.message)
    } else {
      setSession(null)
      setProfile(null)
      setActiveQuickAction('')
      setSelectedFile(null)
      setProjects([])
      setTasks([])
      setWorkspaceRecords([])
      resetRecordForm()
      setPassword('')
      setMode('login')
      setMessage('You have logged out successfully.')
    }
  }

  if (loading) {
  return (
    <div className="loading-screen">
      <h3>Loading BuildSphere Flex...</h3>
      <p>Diagnostic: {debugStatus}</p>
    </div>
  )
}

  if (session) {
    const displayName =
      profile?.full_name ||
      session.user.user_metadata?.full_name ||
      'Engineer'

    const displayProfession =
      profile?.profession ||
      session.user.user_metadata?.profession ||
      'Not selected'

    const effectiveProjects = projects.map((project) => ({
      ...project,
      progress: getProjectProgress(project),
      status: getProjectStatus(project)
    }))
    const filteredCalculationHistory = calculationHistory.filter((item) => {
  const query = calculationSearch.trim().toLowerCase()

  if (!query) return true

  return (
    (item.type || '').toLowerCase().includes(query) ||
    String(item.result || '').toLowerCase().includes(query) ||
    (item.details || '').toLowerCase().includes(query) ||
    (item.date || '').toLowerCase().includes(query)
  )
})

    const filteredProjects = effectiveProjects
      .filter((project) => {
        const matchesSearch =
          (project.name || '').toLowerCase().includes(projectSearch.toLowerCase()) ||
          (project.description || '').toLowerCase().includes(projectSearch.toLowerCase())

        const matchesFilter =
          projectFilter === 'All' || project.status === projectFilter

        return matchesSearch && matchesFilter
      })
      .sort((a, b) => {
        switch (projectSort) {
          case 'oldest':
            return new Date(a.created_at) - new Date(b.created_at)
          case 'deadline_earliest':
            return (a.due_date || '9999-12-31').localeCompare(b.due_date || '9999-12-31')
          case 'deadline_latest':
            return (b.due_date || '').localeCompare(a.due_date || '')
          case 'progress_high':
            return b.progress - a.progress
          case 'progress_low':
            return a.progress - b.progress
          default:
            return new Date(b.created_at) - new Date(a.created_at)
        }
      })

    const totalProjects = effectiveProjects.length
    const completedProjects = effectiveProjects.filter((p) => p.status === 'Completed').length
    const inProgressProjects = effectiveProjects.filter((p) => p.status === 'In Progress').length
    const notStartedProjects = effectiveProjects.filter((p) => p.status === 'Not Started').length
    const onHoldProjects = effectiveProjects.filter((p) => p.status === 'On Hold').length

    const averageProgress = totalProjects
      ? Math.round(effectiveProjects.reduce((sum, p) => sum + p.progress, 0) / totalProjects)
      : 0

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const deadlineProjects = effectiveProjects.filter(
      (project) => project.due_date && project.status !== 'Completed'
    )

    const overdueProjects = deadlineProjects.filter(
      (project) => new Date(`${project.due_date}T00:00:00`) < today
    )

    const upcomingProjects = deadlineProjects.filter((project) => {
      const deadline = new Date(`${project.due_date}T00:00:00`)
      const days = Math.ceil((deadline - today) / 86400000)
      return days >= 0 && days <= 7
    })

    const getDaysRemaining = (dueDate) =>
      Math.ceil((new Date(`${dueDate}T00:00:00`) - today) / 86400000)

    const taskFormFields = (
      <>
        <label>Select Project</label>
        <select
          value={taskForm.project_id}
          onChange={(e) => setTaskForm({ ...taskForm, project_id: e.target.value })}
          required
        >
          <option value="">Choose a project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>

        <label>Task Title</label>
        <input
          value={taskForm.title}
          onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
          placeholder="Enter task title"
          required
        />

        <label>Description</label>
        <textarea
          value={taskForm.description}
          onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
          placeholder="Enter task details"
        />

        <label>Priority</label>
        <select
          value={taskForm.priority}
          onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <label>Task Deadline</label>
        <input
          type="date"
          value={taskForm.due_date}
          onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
        />

        <button type="submit" disabled={savingTask}>
          {savingTask ? 'Saving...' : '➕ Add Task'}
        </button>
      </>
    )

    const taskList = (
      <>
        <h4>Saved Tasks ({tasks.length})</h4>

        {loadingTasks ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks added yet.</p>
        ) : (
          tasks.map((task) => (
            <div className="task-item" key={task.id}>
              <div className="task-item-details">
                <strong
                  style={{
                    textDecoration: task.is_completed ? 'line-through' : 'none',
                    color: task.is_completed ? '#16834a' : 'inherit'
                  }}
                >
                  {task.is_completed ? '✅ ' : '📌 '}
                  {task.title}
                </strong>
                <p>
                  Project: {projects.find((p) => p.id === task.project_id)?.name || 'Unknown'}
                </p>
                <p>Priority: {task.priority}</p>
                <p>Deadline: {task.due_date || 'Not set'}</p>
                <p>{task.description}</p>
                <p>Status: {task.is_completed ? 'Completed' : 'Pending'}</p>
              </div>

              <div className="task-item-actions">
                <button type="button" onClick={() => toggleTaskCompletion(task)}>
                  {task.is_completed ? '↩ Undo' : '✓ Complete'}
                </button>
                <button type="button" onClick={() => editTask(task)}>✏️ Edit</button>
                <button type="button" onClick={() => deleteTask(task.id)}>🗑 Delete</button>
              </div>
            </div>
          ))
        )}
      </>
    )

    const projectList = (
      <div className="saved-projects">
        <h3>📂 My Projects ({projects.length})</h3>

        <div className="project-search-filters">
          <input
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            placeholder="Search projects..."
          />

          <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            {projectStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select value={projectSort} onChange={(e) => setProjectSort(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="deadline_earliest">Earliest Deadline</option>
            <option value="deadline_latest">Latest Deadline</option>
            <option value="progress_high">Highest Progress</option>
            <option value="progress_low">Lowest Progress</option>
          </select>
        </div>

        {loadingProjects ? (
          <p>Loading projects...</p>
        ) : filteredProjects.length === 0 ? (
          <p>No matching projects found.</p>
        ) : (
          filteredProjects.map((project) => (
            <div className="project-item" key={project.id}>
              <div className="project-item-details">
                <strong>📁 {project.name}</strong>
                <p>Construction Type: {project.project_type || 'Not set'}</p>
                <p>Work Category: {project.work_category || 'Not set'}</p>
                {project.description && <p>{project.description}</p>}
                <p>Status: {project.status}</p>
                <p>Start: {project.start_date || 'Not set'} · Deadline: {project.due_date || 'Not set'}</p>
                <p>Progress: {project.progress}%</p>

                <div className="project-progress-track">
                  <div
                    className="project-progress-fill"
                    style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}
                  />
                </div>

                {project.work_activities?.length > 0 && (
                  <div className="saved-activities">
                    <strong>Work Activities</strong>
                    {project.work_activities.map((activity) => (
                      <p key={activity}>
                        {activity} — {project.work_activity_status?.[activity] || 'Pending'}
                      </p>
                    ))}
                    <p>
                      <strong>
                        Completed: {project.work_activities.filter(
                          (activity) => project.work_activity_status?.[activity] === 'Completed'
                        ).length} / {project.work_activities.length}
                      </strong>
                    </p>
                  </div>
                )}
              </div>

              <div className="project-item-actions">
                <button
                  className="logout-button"
                  onClick={() => startEditingProject(projects.find((p) => p.id === project.id))}
                >
                  ✏️ Edit
                </button>
                <button className="logout-button" onClick={() => deleteProject(project.id)}>
                  🗑 Delete
                </button>
              </div>
            </div>
          ))
        )}

        <button className="primary-button" onClick={() => openQuickAction('New Project')}>
          ➕ Create New Project
        </button>
      </div>
    )

    return (
      <div className={`dashboard-page ${theme === 'dark' ? 'dark-theme' : ''}`}>
        <header className="dashboard-header">
          <div className="brand">
  <button
    type="button"
    className="mobile-menu-button"
    onClick={() => setMobileMenuOpen(prev => !prev)}
    aria-label="Toggle navigation menu"
  >
    ☰
  </button>

  <span className="brand-icon">B</span>
  <span>BuildSphere <strong>Flex</strong></span>
</div>

          <div className="header-actions">
            <button
              className="logout-button"
              onClick={() => saveWorkspace({ theme: theme === 'light' ? 'dark' : 'light' })}
              disabled={saving}
            >
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </button>
            <button className="logout-button" onClick={handleLogout}>Log out</button>
          </div>
        </header>

<nav
  className={`desktop-workspace-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}
  aria-label="Main workspace navigation"
  onClick={() => setMobileMenuOpen(false)}
>
  <p className="sidebar-heading">WORKSPACE</p>

  <button
    className={!activeQuickAction ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => {
      setActiveQuickAction('')
      setEditMode(false)
    }}
  >
    🏠 Dashboard
  </button>

  <button
    className={activeQuickAction === 'My Projects' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('My Projects')}
  >
    📁 My Projects
  </button>

  <button
    className={activeQuickAction === 'Engineering Tools' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('Engineering Tools')}
  >
    🧮 Engineering Tools
  </button>

  <button
    className={activeQuickAction === 'Engineering Design Studio' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('Engineering Design Studio')}
  >
    📐 Engineering Design Studio
  </button>

  <button
    className={activeQuickAction === 'Documents' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('Documents')}
  >
    📄 Documents
  </button>

  <button
    className={activeQuickAction === 'AI Assistant' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('AI Assistant')}
  >
    🤖 AI Assistant
  </button>

  <button
    className={activeQuickAction === 'Generate Report' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => openQuickAction('Generate Report')}
  >
    📊 Reports
  </button>

  <p className="sidebar-heading">CONSTRUCTION OPERATIONS</p>
  {operationsModules.map((item) => (
    <button
      key={item.id}
      className={activeQuickAction === item.title ? 'sidebar-link active' : 'sidebar-link'}
      onClick={() => openQuickAction(item.title)}
    >
      {item.icon} {item.title}
    </button>
  ))}

  <button
    className={activeQuickAction === 'Settings' ? 'sidebar-link active' : 'sidebar-link'}
    onClick={() => {
      setActiveQuickAction('Settings')
      setEditMode(false)
      setSettingsFullName(profile?.full_name || fullName)
      setSettingsProfession(profile?.profession || profession)
      clearMessages()
    }}
  >
    ⚙️ Settings
  </button>
</nav>

<main className="dashboard-content">
          {!activeQuickAction && (
            <>
          <section className="welcome-card">
            <p className="eyebrow">YOUR ENGINEERING WORKSPACE</p>
            <h1>Welcome, {displayName}! 👋</h1>
            <p>Your workspace. Your tools. Your way.</p>
            <span className="profession-tag">{displayProfession}</span>
          </section>

          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <section className="workspace-toolbar">
            <div>
              <p className="eyebrow">PERSONAL WORKSPACE</p>
              <h2>{workspaceName}</h2>
              <p>Arrange your workspace to match the way you work.</p>
            </div>
            <button
              className="primary-button workspace-edit-button"
              onClick={() => setEditMode(!editMode)}
            >
              {editMode ? '✓ Done editing' : '⚙ Customize'}
            </button>
          </section>

          {editMode && (
            <section className="workspace-settings">
              <h3>Customize your workspace</h3>
              <label>Workspace name</label>
              <input
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="Enter workspace name"
                maxLength={60}
              />

              <h3>Choose dashboard widgets</h3>
              <div className="widget-options">
                {modules.map((item) => (
                  <label key={item.id} className="widget-option">
                    <input
                      type="checkbox"
                      checked={widgets.includes(item.id)}
                      onChange={() => toggleWidget(item.id)}
                    />
                    <span>{item.icon} {item.title}</span>
                  </label>
                ))}
              </div>

              <button
                className="primary-button"
                onClick={() => saveWorkspace()}
                disabled={saving || !workspaceName.trim()}
              >
                {saving ? 'Saving...' : 'Save workspace'}
              </button>
            </section>
          )}

          <section className="section-heading">
            <div>
              <h2>Your Workspace</h2>
              <p>Your selected tools and modules.</p>
            </div>
          </section>

          <section className="module-grid">
            {modules.filter((item) => widgets.includes(item.id) || item.id === 'design_studio').map((item) => (
              <article className="module-card" key={item.id}>
                <span className="module-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {item.id === 'projects' && (
                  <p><strong>{projects.length}</strong> saved projects</p>
                )}
                <button className="module-open-button" onClick={() => openModule(item.title)}>
                  Open →
                </button>
              </article>
            ))}
          </section>

          {widgets.includes('quick_actions') && (
            <section className="quick-panel">
              <h2>⚡ Quick Actions</h2>
              <p>Complete common tasks with fewer clicks.</p>
              <div className="quick-buttons">
                <button onClick={() => openQuickAction('New Project')}>📁 New Project</button>
                <button onClick={() => openQuickAction('My Projects')}>📂 My Projects</button>
                <button onClick={() => openQuickAction('Add New Task')}>✅ Add New Task</button>
                <button onClick={() => openQuickAction('Quick Calculator')}>🧮 Quick Calculator</button>
                <button onClick={() => openQuickAction('Upload Document')}>📤 Upload Document</button>
                <button onClick={() => openQuickAction('Generate Report')}>📊 Generate Report</button>
                <button onClick={() => openQuickAction('Search Everything')}>🔍 Search Everything</button>
              </div>
            </section>
          )}

            </>
          )}

          {activeQuickAction && (
            <section className="workspace-settings quick-action-window">
              <div className="quick-action-heading">
                <h2>{activeQuickAction}</h2>
                <button
                  className="logout-button page-back-button"
                  onClick={() => {
                    setActiveQuickAction('')
                    setEditingProject(null)
                    setProjectForm(emptyProjectForm)
                    setDocumentPreview(null)
                    clearMessages()
                  }}
                >
                  ← Back to Dashboard
                </button>
              </div>

              {activeQuickAction === 'New Project' && (
                <div>
                  <form onSubmit={editingProject ? updateProject : createProject}>
                    <label>Project name</label>
                    <input
                      value={projectForm.name}
                      onChange={(e) => handleProjectField('name', e.target.value)}
                      placeholder="Enter project name"
                      required
                      maxLength={150}
                    />

                    <label>Project description</label>
                    <textarea
                      value={projectForm.description}
                      onChange={(e) => handleProjectField('description', e.target.value)}
                      placeholder="Describe your project"
                      rows={3}
                    />

                    <label>Construction Type</label>
                    <select
                      value={projectForm.project_type}
                      onChange={(e) => {
                        setProjectForm((previous) => ({
                          ...previous,
                          project_type: e.target.value,
                          work_category: '',
                          work_activities: [],
                          work_activity_status: {}
                        }))
                      }}
                      required
                    >
                      <option value="">Select construction type</option>
                      {constructionTypes.map((item) => (
                        <option key={item.name} value={item.name}>{item.name}</option>
                      ))}
                    </select>

                    {projectForm.project_type && (
                      <>
                        <label>Work Category</label>
                        <select
                          value={projectForm.work_category}
                          onChange={(e) => {
                            setProjectForm((previous) => ({
                              ...previous,
                              work_category: e.target.value,
                              work_activities: [],
                              work_activity_status: {}
                            }))
                          }}
                          required
                        >
                          <option value="">Select work category</option>
                          {availableCategories.map((category) => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </>
                    )}

                    {projectForm.work_category && (
                      <div className="form-group">
                        <label>Work Activities</label>
                        <p>Select the activities required for this work.</p>

                        {availableActivities.length === 0 ? (
                          <p>No predefined activities available.</p>
                        ) : (
                          availableActivities.map((activity) => (
                            <div key={activity} className="activity-item">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={projectForm.work_activities.includes(activity)}
                                  onChange={(e) => {
                                    const selected = e.target.checked
                                    const current = projectForm.work_activities || []

                                    const updatedActivities = selected
                                      ? [...current, activity]
                                      : current.filter((item) => item !== activity)

                                    const updatedStatuses = {
                                      ...projectForm.work_activity_status
                                    }

                                    if (selected) {
                                      updatedStatuses[activity] = 'Pending'
                                    } else {
                                      delete updatedStatuses[activity]
                                    }

                                    setProjectForm((previous) => ({
                                      ...previous,
                                      work_activities: updatedActivities,
                                      work_activity_status: updatedStatuses
                                    }))
                                  }}
                                />
                                {activity}
                              </label>

                              {projectForm.work_activities.includes(activity) && (
                                <select
                                  value={projectForm.work_activity_status?.[activity] || 'Pending'}
                                  onChange={(e) => updateActivityStatus(activity, e.target.value)}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    <div className="project-form-grid">
                      <div className="form-group">
                        <label htmlFor="start_date">Start Date</label>
                        <input
                          id="start_date"
                          type="date"
                          value={projectForm.start_date || ''}
                          onChange={(e) => handleProjectField('start_date', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="due_date">Deadline</label>
                        <input
                          id="due_date"
                          type="date"
                          value={projectForm.due_date || ''}
                          onChange={(e) => handleProjectField('due_date', e.target.value)}
                        />
                      </div>
                    </div>

                    <label>Project status</label>
                    <select
                      value={calculatedFormStatus}
                      onChange={(e) => handleProjectField('status', e.target.value)}
                    >
                      {projectStatuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>

                    {formHasActivities && (
                      <p className="form-hint">
                        Project status is calculated from activity statuses. You can still place the project On Hold.
                      </p>
                    )}

                    <label>Progress (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={calculatedFormProgress}
                      readOnly={formHasActivities}
                      onChange={(e) => handleProjectField('progress', e.target.value)}
                    />

                    {formHasActivities && (
                      <p className="form-hint">
                        Progress is automatically calculated from completed activities.
                      </p>
                    )}

                    <div className="project-form-buttons">
                      <button className="primary-button" type="submit" disabled={savingProject}>
                        {savingProject
                          ? 'Saving...'
                          : editingProject ? 'Update Project' : 'Create Project'}
                      </button>
                      {editingProject && (
                        <button type="button" className="logout-button" onClick={cancelProjectEdit}>
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="project-overview">
                    <h3>📊 Project Overview</h3>
                    <div className="project-overview-grid">
                      <div className="overview-card"><span>Total Projects</span><strong>{totalProjects}</strong></div>
                      <div className="overview-card"><span>In Progress</span><strong>{inProgressProjects}</strong></div>
                      <div className="overview-card"><span>Completed</span><strong>{completedProjects}</strong></div>
                      <div className="overview-card"><span>Not Started</span><strong>{notStartedProjects}</strong></div>
                      <div className="overview-card"><span>On Hold</span><strong>{onHoldProjects}</strong></div>
                      <div className="overview-card"><span>Average Progress</span><strong>{averageProgress}%</strong></div>
                    </div>
                  </div>

                  <div className="deadline-tracker">
                    <h3>📅 Project Deadline Tracker</h3>
                    <div className="deadline-grid">
                      <div className="deadline-card overdue">
                        <span>Overdue Projects</span>
                        <strong>{overdueProjects.length}</strong>
                      </div>
                      <div className="deadline-card upcoming">
                        <span>Due Within 7 Days</span>
                        <strong>{upcomingProjects.length}</strong>
                      </div>
                    </div>

                    <h4>Upcoming &amp; Overdue Projects</h4>
                    {deadlineProjects.length === 0 ? (
                      <p>No pending project deadlines.</p>
                    ) : (
                      deadlineProjects.map((project) => {
                        const days = getDaysRemaining(project.due_date)
                        return (
                          <div className="deadline-item" key={project.id}>
                            <strong>{project.name}</strong>
                            <span>
                              {days < 0
                                ? `${Math.abs(days)} days overdue`
                                : days === 0 ? 'Due today' : `${days} days remaining`}
                            </span>
                          </div>
                        )
                      })
                    )}
                  </div>

                  {projectList}

                  <div className="task-management">
                    <h3>✅ Project Task Management</h3>
                    <form onSubmit={createTask} className="task-form">
                      {taskFormFields}
                    </form>
                    {taskList}
                  </div>
                </div>
              )}

              {activeQuickAction === 'My Projects' && (
                <div>
                  {projectList}
                </div>
              )}

              {activeQuickAction === 'Add New Task' && (
                <div className="task-management">
                  <h3>✅ Add New Task</h3>
                  {projects.length === 0 ? (
                    <p>Please create a project before adding a task.</p>
                  ) : (
                    <form onSubmit={createTask} className="task-form">
                      {taskFormFields}
                    </form>
                  )}
                  {taskList}
                </div>
              )}

              {activeQuickAction === 'Engineering Tools' && (
                <div className="engineering-tools">
                  <h3>Engineering Calculators</h3>
                  <p>Choose a calculator and enter the required measurements.</p>

                  <label>Select calculator</label>
                  <select
                    value={engineeringTool}
                    onChange={(e) => {
                      setEngineeringTool(e.target.value)
                      setEngineeringResult(null)
                    }}
                  >
                    <option value="concrete">Concrete Volume Calculator</option>
                    <option value="bricks">Brick Quantity Calculator</option>
                    <option value="steel">Steel Weight Calculator</option>
                  </select>

                  {engineeringTool === 'concrete' && (
                    <>
                      <h4>Concrete Volume</h4>
                      <p>Volume = Length × Width × Depth</p>
                      <label>Length (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.length}
                        onChange={(e) => updateEngineeringInput('length', e.target.value)}
                        placeholder="Enter length"
                      />
                      <label>Width (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.width}
                        onChange={(e) => updateEngineeringInput('width', e.target.value)}
                        placeholder="Enter width"
                      />
                      <label>Depth (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.depth}
                        onChange={(e) => updateEngineeringInput('depth', e.target.value)}
                        placeholder="Enter depth"
                      />
                    </>
                  )}

                  {engineeringTool === 'bricks' && (
                    <>
                      <h4>Brick Quantity Estimate</h4>
                      <p>Uses the wall face area and brick face area, with a 10% allowance. Mortar joints and openings are not modelled.</p>
                      <label>Wall length (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.wallLength}
                        onChange={(e) => updateEngineeringInput('wallLength', e.target.value)}
                        placeholder="Enter wall length"
                      />
                      <label>Wall height (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.wallHeight}
                        onChange={(e) => updateEngineeringInput('wallHeight', e.target.value)}
                        placeholder="Enter wall height"
                      />
                      <label>Brick length (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.brickLength}
                        onChange={(e) => updateEngineeringInput('brickLength', e.target.value)}
                      />
                      <label>Brick height (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.brickHeight}
                        onChange={(e) => updateEngineeringInput('brickHeight', e.target.value)}
                      />
                    </>
                  )}

                  {engineeringTool === 'steel' && (
                    <>
                      <h4>Steel Bar Weight Estimate</h4>
                      <p>Uses the approximate formula: weight per metre = diameter² ÷ 162.</p>
                      <label>Bar diameter (mm)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.diameter}
                        onChange={(e) => updateEngineeringInput('diameter', e.target.value)}
                        placeholder="For example, 12"
                      />
                      <label>Total bar length (metres)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={engineeringInputs.steelLength}
                        onChange={(e) => updateEngineeringInput('steelLength', e.target.value)}
                        placeholder="Enter total length"
                      />
                    </>
                  )}

                  <button className="primary-button" onClick={calculateEngineering}>
                    Calculate
                  </button>

                  {engineeringResult !== null && (
                    <p className="alert success">{engineeringResult}</p>
                  )}

                  <p className="form-hint">
                    These calculators provide preliminary estimates only. Confirm dimensions, material specifications, applicable standards and engineering designs before using results for actual construction.
                  </p>
                  

<p>Calculate the concrete required for your construction work.</p>

<label>Length (metres)</label>
<input
  type="number"
  value={concreteLength}
  onChange={(e) => setConcreteLength(e.target.value)}
  placeholder="Enter length"
/>

<label>Width (metres)</label>
<input
  type="number"
  value={concreteWidth}
  onChange={(e) => setConcreteWidth(e.target.value)}
  placeholder="Enter width"
/>

<label>Height / Depth (metres)</label>
<input
  type="number"
  value={concreteHeight}
  onChange={(e) => setConcreteHeight(e.target.value)}
  placeholder="Enter height"
/>

<button onClick={calculateConcreteVolume}>
  Calculate Volume
</button>
{concreteResult !== null && (
  <div>
    <h3>Concrete Volume: {concreteResult}</h3>

    {!concreteResult.startsWith('Please') && (
      <button
  onClick={() =>
    saveCalculation(
      'Concrete Volume',
      concreteResult,
      `Length: ${concreteLength} m, Width: ${concreteWidth} m, Height: ${concreteHeight} m`,
      {
        length: concreteLength,
        width: concreteWidth,
        height: concreteHeight
      }
    )
  }
>
  {editingCalculationId ? 'Update Calculation' : 'Save Calculation'}
</button>
    )}
  </div>
)}
<hr />

<h2>Brick Quantity Calculator</h2>

<p>Estimate the number of bricks required for a wall.</p>

<label>Wall Length (metres)</label>
<input
  type="number"
  min="0"
  step="any"
  value={wallLength}
  onChange={(e) => setWallLength(e.target.value)}
  placeholder="Enter wall length"
/>

<label>Wall Height (metres)</label>
<input
  type="number"
  min="0"
  step="any"
  value={wallHeight}
  onChange={(e) => setWallHeight(e.target.value)}
  placeholder="Enter wall height"
/>

<button onClick={calculateBrickQuantity}>
  Calculate Bricks
</button>

{brickResult !== null && (
  <div>
    <h3>Estimated Brick Quantity: {brickResult}</h3>

    {!brickResult.startsWith('Please') && (
      <button
        onClick={() =>
          saveCalculation(
  'Brick Quantity',
  brickResult,
  `Wall Length: ${wallLength} m, Wall Height: ${wallHeight} m`,
  {
    wallLength: wallLength,
    wallHeight: wallHeight
  }
)
        }
      >
  {editingCalculationId ? 'Update Calculation' : 'Save Calculation'}
</button>
    )}
  </div>
)}

<p>
  Note: Uses an assumed brick size of 190 × 90 mm,
  10 mm mortar joints and 10% wastage. This is an estimate.
</p>
<hr />

<h2>Steel Weight Calculator</h2>

<p>Calculate the approximate weight of a reinforcement steel bar.</p>

<label>Steel Diameter (mm)</label>
<input
  type="number"
  min="0"
  step="any"
  value={steelDiameter}
  onChange={(e) => setSteelDiameter(e.target.value)}
  placeholder="Example: 12"
/>

<label>Steel Bar Length (metres)</label>
<input
  type="number"
  min="0"
  step="any"
  value={steelLength}
  onChange={(e) => setSteelLength(e.target.value)}
  placeholder="Example: 12"
/>

<button onClick={calculateSteelWeight}>
  Calculate Steel Weight
</button>

{steelResult !== null && (
  <div>
    <h3>Estimated Steel Weight: {steelResult}</h3>

    {!steelResult.startsWith('Please') && (
      <button
        onClick={() =>
          saveCalculation(
  'Steel Weight',
  steelResult,
  `Diameter: ${steelDiameter} mm, Length: ${steelLength} m`,
  {
    steelDiameter: steelDiameter,
    steelLength: steelLength
  }
)
        }
      >
  {editingCalculationId ? 'Update Calculation' : 'Save Calculation'}
</button>
    )}
  </div>
)}

<p>
  Note: Uses the approximate formula D² / 162 × Length.
  This is a theoretical estimate, not a structural design check.
</p>
<hr />

<h2>Concrete Material Estimator</h2>

<p>Estimate the materials required for concrete work.</p>

<label>Required Concrete Volume (m³)</label>
<input
  type="number"
  min="0"
  step="any"
  value={materialConcreteVolume}
  onChange={(e) => setMaterialConcreteVolume(e.target.value)}
  placeholder="Enter concrete volume"
/>

<label>Concrete Mix Ratio</label>
<select
  value={materialMixRatio}
  onChange={(e) => setMaterialMixRatio(e.target.value)}
>
  <option value="1:2:4">1 : 2 : 4</option>
  <option value="1:1.5:3">1 : 1.5 : 3</option>
  <option value="1:3:6">1 : 3 : 6</option>
</select>

<button onClick={calculateConcreteMaterials}>
  Estimate Materials
</button>

{materialResult !== null && (
  typeof materialResult === 'string' ? (
    <h3>{materialResult}</h3>
  ) : (
    <div>
  <h3>Estimated Material Requirements</h3>

  <p>Cement: {materialResult.cement}</p>
  <p>Sand: {materialResult.sand}</p>
  <p>Coarse Aggregate: {materialResult.aggregate}</p>

  <button
  onClick={() =>
    saveCalculation(
      'Concrete Material Estimate',
      `Cement: ${materialResult.cement}, Sand: ${materialResult.sand}, Aggregate: ${materialResult.aggregate}`,
      `Concrete Volume: ${materialConcreteVolume} m³, Mix Ratio: ${materialMixRatio}`,
      {
        materialConcreteVolume: materialConcreteVolume,
        materialMixRatio: materialMixRatio
      }
    )
  }
>
  {editingCalculationId ? 'Update Calculation' : 'Save Calculation'}
</button>
</div>
  )
)}

<p>
  Note: Estimates use a dry-volume factor of 1.54,
  cement density of 1440 kg/m³ and 50 kg cement bags.
  Actual quantities depend on the approved mix design.
</p>
<hr />
<div className="calculation-dashboard">
  <h2>📊 Calculation Overview</h2>

  <div className="calculation-stats">
    <div className="stat-card">
      <h3>Total Calculations</h3>
      <p>{calculationHistory.length}</p>
    </div>

    <div className="stat-card">
      <h3>Most Used Calculator</h3>
      <p>
        {calculationHistory.length === 0
          ? 'No data'
          : Object.entries(
              calculationHistory.reduce((counts, item) => {
                counts[item.type] = (counts[item.type] || 0) + 1
                return counts
              }, {})
            ).sort((a, b) => b[1] - a[1])[0][0]}
      </p>
    </div>
  </div>

  <h3>Calculator Usage Summary</h3>

  {Object.entries(
    calculationHistory.reduce((counts, item) => {
      counts[item.type] = (counts[item.type] || 0) + 1
      return counts
    }, {})
  ).map(([type, count]) => (
    <div key={type} className="usage-item">
      <p>{type}: {count}</p>
      <div className="usage-bar">
        <div
          className="usage-fill"
          style={{
            width: `${(count / calculationHistory.length) * 100}%`
          }}
        />
      </div>
    </div>
  ))}
</div>
<h2>Saved Calculation History</h2>
<div className="report-generator">
  <h3>Engineering Calculation Report</h3>

  <label>Project Name</label>
  <input
    type="text"
    value={reportProjectName}
    onChange={(e) => setReportProjectName(e.target.value)}
    placeholder="Enter project name"
  />

  <button
    type="button"
    className="primary-button"
    onClick={generateCalculationReport}
    disabled={calculationHistory.length === 0}
  >
    📄 Generate PDF Report
  </button>
</div>
<button
  className="primary-button"
  disabled={calculationHistory.length === 0}
  onClick={() => {
    const headers = ['Calculator Type', 'Result', 'Details', 'Date']

    const rows = filteredCalculationHistory.map((item) => [
      item.type,
      item.result,
      item.details,
      item.date
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'BuildSphere-Calculation-History.csv'
    link.click()

    URL.revokeObjectURL(url)
  }}
>
  📥 Export Calculation History
</button>

<p>View, search and manage your previous engineering calculations.</p>

<input
  type="search"
  value={calculationSearch}
  onChange={(e) => setCalculationSearch(e.target.value)}
  placeholder="Search by calculator type, result or details..."
/>

{editingCalculationId && (
  <button onClick={cancelEdit}>
    Cancel Edit
  </button>
)}

{calculationHistory.length === 0 ? (
  <p>No saved calculations yet.</p>
) : filteredCalculationHistory.length === 0 ? (
  <p>No calculations match your search.</p>
) : (
  <div className="calculation-history">
    {filteredCalculationHistory.map((item) => (
      <div key={item.id} className="history-item">
        <h3>{item.type}</h3>

        <p><strong>Result:</strong> {item.result}</p>

        <p><strong>Details:</strong> {item.details}</p>

        <p><strong>Date:</strong> {item.date}</p>

        <div className="history-actions">
          <button onClick={() => reuseCalculation(item)}>
            Reuse
          </button>

          <button onClick={() => editCalculation(item)}>
            Edit
          </button>

          <button onClick={() => deleteCalculation(item.id)}>
            Delete
          </button>
        </div>
      </div>
    ))}
  </div>
)}
              </div>
            )}

              {activeQuickAction === 'Quick Actions' && (
                <div className="quick-page-grid">
                  <button onClick={() => openQuickAction('New Project')}>📁 New Project</button>
                  <button onClick={() => openQuickAction('My Projects')}>📂 My Projects</button>
                  <button onClick={() => openQuickAction('Add New Task')}>✅ Add New Task</button>
                  <button onClick={() => openQuickAction('Quick Calculator')}>🧮 Quick Calculator</button>
                  <button onClick={() => openQuickAction('Upload Document')}>📤 Upload Document</button>
                  <button onClick={() => openQuickAction('Generate Report')}>📊 Generate Report</button>
                  <button onClick={() => openQuickAction('Search Everything')}>🔍 Search Everything</button>
                </div>
              )}

              {activeQuickAction === 'Quick Calculator' && (
                <div>
                  <label>First number</label>
                  <input
                    type="number"
                    value={calcA}
                    onChange={(e) => setCalcA(e.target.value)}
                    placeholder="Enter first number"
                  />

                  <label>Operation</label>
                  <select value={calcOperator} onChange={(e) => setCalcOperator(e.target.value)}>
                    <option value="+">Addition (+)</option>
                    <option value="-">Subtraction (-)</option>
                    <option value="*">Multiplication (×)</option>
                    <option value="/">Division (÷)</option>
                  </select>

                  <label>Second number</label>
                  <input
                    type="number"
                    value={calcB}
                    onChange={(e) => setCalcB(e.target.value)}
                    placeholder="Enter second number"
                  />

                  <button className="primary-button" onClick={calculate}>Calculate</button>
                  {calcResult !== null && (
                    <p className="alert success">Result: {calcResult}</p>
                  )}
                </div>
              )}

              {(activeQuickAction === 'Upload Document' ||
  activeQuickAction === 'Documents') && (
  <div className="document-management">

    <h3>📁 Engineering Document Management</h3>

    <p>
      Upload, organize, preview and manage your engineering documents.
    </p>

    <div className="document-upload-section">

      <h4>Upload New Document</h4>

      <label>Select Project</label>

      <select
        value={documentProjectId}
        onChange={(e) => setDocumentProjectId(e.target.value)}
      >
        <option value="general">General Documents</option>

        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>

    
<label htmlFor="engineering-document-input">
  Select a document
</label>

<input
  ref={fileInputRef}
  id="engineering-document-input"
  name="engineeringDocument"
  type="file"
  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
  onChange={handleDocumentFileChange}
  style={{
    display: 'block',
    width: '100%',
    minHeight: '55px',
    padding: '12px',
    fontSize: '16px',
    margin: '12px 0',
    opacity: 1,
    pointerEvents: 'auto'
  }}
/>
{selectedFile ? (
  <div className="alert success">
    <p>Selected: {selectedFile.name}</p>
    <p>
      Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
    </p>
  </div>
) : (
  <p>Waiting for file selection...</p>
)}
      <button
        type="button"
        className="primary-button"
        onClick={uploadDocument}
        disabled={!selectedFile || uploadingDocument}
      >
        {uploadingDocument ? 'Uploading...' : '📤 Upload Document'}
      </button>

      <p className="form-hint">
        Maximum file size: 20 MB.
        Files are stored privately in Supabase Storage.
      </p>

    </div>

    <hr />

    <h3>📄 Uploaded Documents ({documents.length})</h3>

    <input
      type="search"
      value={documentSearch}
      onChange={(e) => setDocumentSearch(e.target.value)}
      placeholder="Search documents..."
    />

    {loadingDocuments ? (
      <p>Loading documents...</p>
    ) : documents.filter((item) =>
      item.name.toLowerCase().includes(documentSearch.toLowerCase()) ||
      item.projectName.toLowerCase().includes(documentSearch.toLowerCase())
    ).length === 0 ? (
      <p>No documents found.</p>
    ) : (
      documents
        .filter((item) =>
          item.name.toLowerCase().includes(documentSearch.toLowerCase()) ||
          item.projectName.toLowerCase().includes(documentSearch.toLowerCase())
        )
        .map((document) => (
          <div className="document-item" key={document.path}>

            <div className="document-details">

              <strong>📄 {document.name}</strong>

              <p>
                Project: {document.projectName}
              </p>

              <p>
                Uploaded: {
                  document.created_at
                    ? new Date(document.created_at).toLocaleString()
                    : 'Date unavailable'
                }
              </p>

            </div>

            <div className="document-actions">

              <button
                type="button"
                onClick={() => previewDocument(document)}
              >
                👁 Preview
              </button>

              <button
                type="button"
                onClick={() => downloadDocument(document)}
              >
                📥 Download
              </button>

              <button
                type="button"
                onClick={() => deleteDocument(document)}
              >
                🗑 Delete
              </button>

            </div>

          </div>
        ))
    )}

    {documentPreview && (
      <div className="document-preview">

        <div className="quick-action-heading">
          <h3>{documentPreview.name}</h3>

          <button
            type="button"
            className="logout-button"
            onClick={() => setDocumentPreview(null)}
          >
            ✕ Close Preview
          </button>
        </div>

        <iframe
          src={documentPreview.url}
          title="Document Preview"
          width="100%"
          height="500"
          style={{ border: '1px solid #ddd', borderRadius: '8px' }}
        />

      </div>
    )}

  </div>
)}

              {activeQuickAction === 'Generate Report' && (
                <div>
                  <h3>Workspace Summary Report</h3>
                  <p>Workspace: {workspaceName}</p>
                  <p>Profession: {displayProfession}</p>
                  <p>Saved projects: {projects.length}</p>
                  <p>Selected widgets: {widgets.length}</p>

                  <button
                    className="primary-button"
                    onClick={() => {
                      const report = [
                        'BUILDSPHERE FLEX - WORKSPACE REPORT',
                        `Workspace: ${workspaceName}`,
                        `Profession: ${displayProfession}`,
                        ...effectiveProjects.map((project) =>
                          `${project.name} | ${project.status} | ${project.progress}%`
                        ),
                        `Selected widgets: ${widgets.join(', ')}`
                      ].join('\n')

                      const blob = new Blob([report], { type: 'text/plain' })
                      const url = URL.createObjectURL(blob)
                      const link = document.createElement('a')
                      link.href = url
                      link.download = 'workspace-report.txt'
                      link.click()
                      URL.revokeObjectURL(url)
                    }}
                  >
                    Download Report
                  </button>
                </div>
              )}

{activeQuickAction === 'Settings' && (
  <div className="settings-page">
    <div className="settings-page-header">
      <h2>⚙️ Settings</h2>
      <p>Manage your personal profile and workspace preferences.</p>
    </div>

    <section className="settings-section">
      <h3>Profile Information</h3>

      <label htmlFor="settings-full-name">Full Name</label>
      <input
        id="settings-full-name"
        type="text"
        value={settingsFullName}
        onChange={(event) => setSettingsFullName(event.target.value)}
        placeholder="Enter your full name"
        autoComplete="name"
      />

      <label htmlFor="settings-profession">Profession</label>
      <select
        id="settings-profession"
        value={settingsProfession}
        onChange={(event) => setSettingsProfession(event.target.value)}
      >
        <option value="">Select your profession</option>
        {professions.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
    </section>

    <section className="settings-section">
      <h3>Workspace Preferences</h3>

      <label htmlFor="settings-workspace-name">Workspace Name</label>
      <input
        id="settings-workspace-name"
        type="text"
        value={workspaceName}
        onChange={(event) => setWorkspaceName(event.target.value)}
        placeholder="Enter workspace name"
      />

      <label htmlFor="settings-theme">Appearance</label>
      <select
        id="settings-theme"
        value={theme}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="light">Light Mode</option>
        <option value="dark">Dark Mode</option>
      </select>
    </section>

    <section className="settings-section">
      <h3>Dashboard Widgets</h3>
      <p>Choose which widgets are enabled in your workspace.</p>

      <div className="settings-widget-list">
        {defaultWidgets.map((widget) => (
          <label className="settings-widget-option" key={widget}>
            <input
              type="checkbox"
              checked={widgets.includes(widget)}
              onChange={() => toggleWidget(widget)}
            />
            <span>
              {widget.replaceAll('_', ' ').replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
              )}
            </span>
          </label>
        ))}
      </div>
    </section>

    <button
      type="button"
      className="primary-button"
      onClick={saveSettings}
      disabled={saving}
    >
      {saving ? 'Saving Settings...' : 'Save Settings'}
    </button>
  </div>
)}

{activeQuickAction === 'AI Assistant' && (
  <div className="ai-assistant-panel">
    <h2>🤖 BuildSphere AI</h2>
    <p>Your engineering and construction assistant.</p>

    <div className="ai-suggestions">
      <p><strong>Try asking:</strong></p>

      {[
        'Explain how to calculate concrete volume.',
        'What materials are needed for house construction?',
        'Explain the difference between one-way and two-way slabs.',
        'How can I prepare a construction project report?'
      ].map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={aiLoading}
          onClick={() => sendAiMessage(prompt)}
        >
          {prompt}
        </button>
      ))}
    </div>

    <div className="ai-chat-messages">
      {aiMessages.length === 0 && (
        <p>Welcome! Ask me any engineering or construction question.</p>
      )}

      {aiMessages.map((item, index) => (
        <div
          key={index}
          className={`ai-message ${item.role}`}
        >
          <strong>
            {item.role === 'user' ? 'You' : 'BuildSphere AI'}
          </strong>
          <p>{item.content}</p>
        </div>
      ))}

      {aiLoading && (
        <p className="ai-loading">BuildSphere AI is thinking...</p>
      )}
    </div>

    {aiError && (
      <p className="error-message">{aiError}</p>
    )}

    <form
      className="ai-chat-form"
      onSubmit={(event) => {
        event.preventDefault()
        sendAiMessage()
      }}
    >
      <textarea
        value={aiInput}
        onChange={(event) => setAiInput(event.target.value)}
        placeholder="Ask your engineering question..."
        rows={3}
        disabled={aiLoading}
      />

      <button
        type="submit"
        disabled={aiLoading || !aiInput.trim()}
      >
        {aiLoading ? 'Please wait...' : 'Send Message'}
      </button>
    </form>

    <button
      type="button"
      onClick={() => {
        setAiMessages([])
        setAiError('')
        setAiInput('')
      }}
    >
      Clear Chat
    </button>

    <p>
      AI responses are for guidance and learning.
      Verify safety-critical engineering decisions with a qualified professional.
    </p>
  </div>
)}




              {activeQuickAction === 'Engineering Design Studio' && (
                <section className="design-studio-page">
                  <div className="operations-page-heading">
                    <div>
                      <p className="eyebrow">BUILDSPhERE FLEX · DESIGN</p>
                      <h2>📐 Engineering Design Studio</h2>
                      <p>Draft conceptual layouts, organize discipline symbols and save your drawings.</p>
                    </div>
                    <div className="operations-form-actions">
                      <button type="button" onClick={() => setActiveQuickAction('')}>← Back</button>
                      <button type="button" onClick={saveCadDesign} disabled={cadSaving}>{cadSaving ? 'Saving…' : 'Save Drawing'}</button>
                    </div>
                  </div>

                  <div className="operations-form-grid">
                    <label>Drawing name
                      <input value={cadDesignName} onChange={(e) => setCadDesignName(e.target.value)} placeholder="e.g. Ground Floor Plan" />
                    </label>
                    <label>Design discipline
                      <select value={cadDiscipline} onChange={(e) => setCadDiscipline(e.target.value)}>
                        <option>Architecture</option><option>Structural</option><option>Electrical</option><option>Mechanical / HVAC</option><option>Plumbing</option>
                      </select>
                    </label>
                    <label>View
                      <select value={cadView} onChange={(e) => setCadView(e.target.value)}><option>2D</option><option>3D Concept Preview</option></select>
                    </label>
                    <label>Linked project
                      <select value={cadProjectId} onChange={(e) => setCadProjectId(e.target.value)}><option value="">General workspace drawing</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
                    </label>
                    <label>Drawing scale
                      <select value={cadScale} onChange={(e) => setCadScale(e.target.value)}><option>1:50</option><option>1:100</option><option>1:200</option><option>1:500</option><option>Concept / NTS</option></select>
                    </label>
                  </div>

                  <div className="design-studio-toolbar">
                    {[
                      ['select','Select'],['line','Line'],['rectangle','Rectangle'],['circle','Circle'],['wall','Wall'],['dimension','Dimension'],
                      ...(cadDiscipline === 'Architecture' ? [['room','Room'],['door','Door'],['window','Window']] : []),
                      ...(cadDiscipline === 'Structural' ? [['column','Column'],['beam','Beam'],['slab','Slab'],['footing','Footing'],['rebar','Rebar line']] : []),
                      ...(cadDiscipline === 'Electrical' ? [['electrical','Distribution board'],['light','Light point'],['socket','Socket'],['switch','Switch']] : []),
                      ...(cadDiscipline === 'Mechanical / HVAC' ? [['hvac','HVAC unit'],['vent','Vent'],['duct','Duct']] : []),
                      ...(cadDiscipline === 'Plumbing' ? [['plumbing','Pipe point'],['drain','Floor drain'],['valve','Valve']] : [])
                    ].map(([tool, label]) => <button key={tool} type="button" className={cadTool === tool ? 'active' : ''} onClick={() => setCadTool(tool)}>{label}</button>)}
                    <button type="button" onClick={undoCad} disabled={!cadUndoStack.length}>Undo</button>
                    <button type="button" onClick={redoCad} disabled={!cadRedoStack.length}>Redo</button>
                    <button type="button" onClick={() => moveCadSelection(-10, 0)} disabled={!cadSelectedId}>← Move</button><button type="button" onClick={() => moveCadSelection(10, 0)} disabled={!cadSelectedId}>Move →</button><button type="button" onClick={() => moveCadSelection(0, -10)} disabled={!cadSelectedId}>↑ Move</button><button type="button" onClick={() => moveCadSelection(0, 10)} disabled={!cadSelectedId}>↓ Move</button><button type="button" onClick={deleteCadSelection} disabled={!cadSelectedId}>Delete selected</button>
                    <button type="button" onClick={() => setCadZoom((z) => Math.min(2, z + 0.1))}>Zoom +</button>
                    <button type="button" onClick={() => setCadZoom((z) => Math.max(0.5, z - 0.1))}>Zoom −</button>
                    <button type="button" onClick={() => setCadGridVisible((visible) => !visible)}>{cadGridVisible ? 'Hide grid' : 'Show grid'}</button>
                    <button type="button" onClick={exportCadSvg}>Export SVG</button>
                    <button type="button" onClick={exportCadDxf}>Export DXF</button>
                  </div>

                  {cadView === '2D' ? (
                    <div className="design-canvas-wrap">
                      <svg id="buildsphere-cad-canvas" viewBox={`0 0 ${1000 / cadZoom} ${650 / cadZoom}`} role="img" aria-label="2D CAD drafting canvas" onClick={handleCadCanvasClick} style={{ width: '100%', minHeight: '420px', background: '#fff', touchAction: 'manipulation', cursor: cadTool === 'select' ? 'default' : 'crosshair' }}>
                        <defs><pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="1"/></pattern></defs>
                        {cadGridVisible ? <rect width="1000" height="650" fill="url(#cad-grid)" /> : <rect width="1000" height="650" fill="#fff" />}
                        <text x="24" y="34" fill="#64748b" fontSize="13">{cadDesignName} · {cadDiscipline} · Scale {cadScale}</text>
                        {cadShapes.map((shape) => {
                          const selected = shape.id === cadSelectedId
                          const common = { stroke: selected ? '#ef4444' : shape.stroke, strokeWidth: shape.strokeWidth || 2, fill: shape.fill || 'none' }
                          return <g key={shape.id} onClick={(event) => { event.stopPropagation(); setCadSelectedId(shape.id); setCadTool('select') }} style={{ cursor: 'pointer' }}>
                            {shape.type === 'line' || shape.type === 'wall' ? <line x1={shape.x} y1={shape.y} x2={shape.x2} y2={shape.y2} {...common}/> : null}
                            {shape.type === 'rectangle' ? <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} {...common}/> : null}
                            {shape.type === 'circle' ? <circle cx={shape.x} cy={shape.y} r={shape.r} {...common}/> : null}
                            {shape.type === 'dimension' ? <g><line x1={shape.x} y1={shape.y} x2={shape.x2} y2={shape.y2} stroke="#d97706" strokeWidth="1.5"/><path d={`M ${shape.x} ${shape.y-6} l 0 12 M ${shape.x2} ${shape.y2-6} l 0 12`} stroke="#d97706"/><text x={(shape.x+shape.x2)/2} y={shape.y-9} textAnchor="middle" fill="#92400e" fontSize="13">{shape.label}</text></g> : null}
                            {shape.type === 'symbol' ? <g><circle cx={shape.x} cy={shape.y} r="17" fill={shape.symbol === 'light' ? '#fef3c7' : '#eff6ff'} stroke={shape.symbol === 'light' ? '#d97706' : '#2563eb'} strokeWidth="2"/><text x={shape.x} y={shape.y+5} textAnchor="middle" fill="#1e40af" fontSize="11">{shape.label}</text></g> : null}
                            {shape.label && shape.type !== 'dimension' && shape.type !== 'symbol' ? <text x={shape.x+4} y={shape.y-7} fill="#475569" fontSize="12">{shape.label}</text> : null}
                            {selected ? <circle cx={shape.x} cy={shape.y} r="5" fill="#ef4444"/> : null}
                          </g>
                        })}
                      </svg>
                    </div>
                  ) : (
                    <div className="design-canvas-wrap" style={{ minHeight: 420, display: 'grid', placeItems: 'center', background: '#f1f5f9', overflow: 'hidden' }}>
                      <svg viewBox="0 0 700 420" style={{ width: '100%', maxWidth: 800 }} role="img" aria-label="Illustrative 3D building concept preview">
                        <polygon points="170,190 350,90 535,190 350,292" fill="#dbeafe" stroke="#334155" strokeWidth="3"/>
                        <polygon points="170,190 350,292 350,365 170,260" fill="#bfdbfe" stroke="#334155" strokeWidth="3"/>
                        <polygon points="350,292 535,190 535,260 350,365" fill="#93c5fd" stroke="#334155" strokeWidth="3"/>
                        <polygon points="215,190 350,115 490,190 350,265" fill="#eff6ff" stroke="#64748b" strokeWidth="2"/>
                        <text x="350" y="395" textAnchor="middle" fill="#334155" fontSize="15">Illustrative 3D concept preview · not a BIM or structural model</text>
                      </svg>
                    </div>
                  )}

                  <p className="caption">Tool: {cadTool} · Objects: {cadShapes.length} · Zoom: {Math.round(cadZoom * 100)}% · Scale: {cadScale} · Project: {projects.find((project) => project.id === cadProjectId)?.name || 'General workspace'}. Select a tool and tap/click the canvas to place an object. Select an object and use the move or delete controls to edit it. All discipline symbols are conceptual placeholders.</p>
                  <div className="operations-records-heading"><h3>Saved drawings</h3></div>
                  <div className="operations-record-list">
                    {workspaceRecords.filter((record) => record.record_type === 'design_studio').map((record) => (
                      <div className="operations-record-card" key={record.id}>
                        <div><strong>{record.title}</strong><p>{record.data?.discipline || 'Architecture'} · {record.data?.shapes?.length || 0} objects · {projects.find((project) => project.id === record.data?.project_id)?.name || 'General workspace'} · {record.data?.scale || '1:100'}</p></div>
                        <div className="operations-record-actions"><button type="button" onClick={() => openCadDesign(record)}>Open</button><button type="button" onClick={() => { setCadDesignName(`${record.title} copy`); setCadShapes(record.data?.shapes || []); }}>Duplicate</button></div>
                      </div>
                    ))}
                    {!workspaceRecords.some((record) => record.record_type === 'design_studio') && <p>No drawings saved yet.</p>}
                  </div>
                  <p className="caption">Engineering note: This is a starter drafting and visualization tool. DXF export supports basic line, circle and rectangle geometry. It does not replace AutoCAD, BIM authoring, code-compliant engineering analysis or professional design review.</p>
                </section>
              )}

              {operationsModules.some((item) => item.title === activeQuickAction) && (() => {
                const module = operationsModules.find((item) => item.title === activeQuickAction)
                const moduleRecords = workspaceRecords.filter((item) =>
                  item.record_type === module.id &&
                  `${item.title} ${JSON.stringify(item.data || {})}`.toLowerCase().includes(recordSearch.toLowerCase())
                )
                const fieldLabels = {
                  name: ({ workers: 'Worker full name', suppliers: 'Supplier / company name', site_diary: 'Diary entry title', materials: 'Material name', clients: 'Client / company name', expenses: 'Expense title', invoices: 'Invoice title', quotations: 'Quotation title', equipment: 'Equipment name', quality: 'Inspection title', safety: 'Safety record title', bim: 'Drawing / model title' }[module.id] || 'Record title'),
                  worker_id: module.id === 'attendance' ? 'Select worker' : 'Worker ID', role: 'Job role / designation', project: 'Assigned project', contact: 'Phone number', email: 'Email address', address: 'Full address', status: 'Status', date: 'Record date', due_date: 'Due date', quantity: 'Quantity', unit: 'Unit', amount: 'Amount / cost (₹)', category: 'Category', assigned_to: 'Assigned to', location: 'Location', notes: 'Notes / description',
                  wage_basis: 'Wage calculation type', wage_rate: 'Wage rate (₹)', working_days: 'Working days in pay period', days_worked: 'Days worked (manual fallback)', hours_worked: 'Hours worked', overtime_hours: 'Overtime hours', period_start: 'Pay period start', period_end: 'Pay period end', overtime_rate: 'Overtime rate per hour (₹)', advance: 'Salary advance (₹)', deductions: 'Other deductions (₹)', salary_period: 'Salary period', joining_date: 'Joining date', supplier_id: 'Supplier ID', contact_person: 'Contact person', purchase_order: 'Purchase order number', material_name: 'Material name', unit_cost: 'Unit price / cost (₹)', delivery_status: 'Delivery status', payment_status: 'Payment status', invoice_number: 'Invoice number', supplier_name: 'Supplier name', material_code: 'Material code', storage_location: 'Storage location', shift: 'Shift', check_in: 'Check-in time', check_out: 'Check-out time', weather: 'Weather conditions', site_supervisor: 'Site supervisor', work_completed: 'Work completed today', work_in_progress: 'Work in progress', progress_percent: 'Progress (%)', workers_present: 'Workers present', equipment_used: 'Equipment used', materials_used: 'Materials used', delay_status: 'Delay status', delay_reason: 'Delay reason', issues: 'Issues encountered', safety_observations: 'Safety observations', corrective_actions: 'Corrective actions', photo_links: 'Site photo links', document_links: 'Supporting document links', expense_type: 'Expense type', payment_method: 'Payment method', paid_to: 'Paid to', receipt_reference: 'Receipt reference', approved_by: 'Approved by', budget_amount: 'Project budget (₹)', tax_percent: 'Tax (%)', tax_amount: 'Tax amount (₹)', total_amount: 'Total amount (₹)', paid_amount: 'Amount paid (₹)', balance_amount: 'Balance due (₹)', payment_reference: 'Payment reference', quotation_number: 'Quotation number', valid_until: 'Valid until', terms_conditions: 'Terms and conditions', actual_start: 'Actual start date', actual_finish: 'Actual finish date', priority: 'Priority', dependency: 'Depends on', duration_days: 'Duration (days)', responsibility: 'Responsibility', permission_level: 'Permission level', client_id: 'Client ID', equipment_id: 'Equipment ID', rental_cost: 'Rental cost (₹)', maintenance_date: 'Last maintenance date', next_service_date: 'Next service date', operator: 'Operator', inspection_type: 'Inspection type', inspector: 'Inspector', test_reference: 'Test reference', result: 'Inspection result', severity: 'Severity', closure_date: 'Closure date', safety_type: 'Safety record type', reported_by: 'Reported by', hazard_category: 'Hazard category', risk_level: 'Risk level', people_involved: 'People involved', ppe_status: 'PPE status', incident_reference: 'Incident reference', resource_type: 'Resource type', subject: 'Subject', reference_link: 'Reference link', drawing_number: 'Drawing number', discipline: 'Discipline', revision: 'Revision', document_type: 'Document type', prepared_by: 'Prepared by', checked_by: 'Checked by', file_link: 'Drawing / model file link', transaction_type: 'Stock transaction', reorder_level: 'Reorder level', worker_id: 'Employee / Worker ID', department: 'Department', reporting_manager: 'Reporting manager', alternate_contact: 'Alternate phone number', website: 'Website', industry: 'Industry / business type', lead_source: 'Lead source', tax_id: 'GST / Tax ID', brand: 'Brand / manufacturer', model: 'Model', ownership_type: 'Ownership type', purchase_cost: 'Purchase cost (₹)', rental_basis: 'Rental charging basis', operating_hours: 'Operating hours', fuel_type: 'Fuel type', insurance_expiry: 'Insurance expiry date', test_name: 'Test name', sample_id: 'Sample / batch ID', laboratory: 'Testing laboratory', standard_reference: 'Applicable standard / code', measured_value: 'Measured value', measurement_unit: 'Measurement unit', acceptance_criteria: 'Acceptance criteria', ncr_number: 'Non-conformance report (NCR) number', evidence_link: 'Photo / evidence link', hazard_description: 'Hazard description', likelihood: 'Likelihood', investigation_findings: 'Investigation findings', first_aid_details: 'First-aid details', incident_date: 'Incident date', action_due_date: 'Corrective action due date', duration_hours: 'Learning duration (hours)', bookmarked: 'Bookmark this resource', submission_date: 'Submission date', issue_date: 'Drawing issue date', revision_notes: 'Revision description', approval_comments: 'Review / approval comments'
                }
                const moduleAmountTotal = moduleRecords.reduce((sum, item) => sum + Number(item.data?.total_amount ?? item.data?.amount ?? item.data?.purchase_cost ?? 0), 0)
                const modulePendingCount = moduleRecords.filter((item) => ['Pending','Draft','Submitted','Under Review','Open','Action Required','Unpaid'].includes(item.data?.status)).length
                const moduleCompletedCount = moduleRecords.filter((item) => ['Completed','Approved','Closed','Paid','Resolved','Delivered'].includes(item.data?.status)).length
                const formatModuleMoney = (value) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
                return (
                  <div className="operations-page">
                    <div className="operations-page-heading">
                      <div>
                        <h2>{module.icon} {module.title}</h2>
                        <p>{module.description}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span className="operations-count">{moduleRecords.length} records</span>
                        <button type="button" className="logout-button" onClick={() => downloadOperationsCsv(module, moduleRecords)}>Export CSV</button>{module.id === 'workers' && <button type="button" className="primary-button" onClick={downloadPayrollSummary}>Download Payroll PDF</button>}
                      </div>
                    </div>
                    <div className="worker-payroll-preview operations-summary-grid">
                      <div><span>Records shown</span><strong>{moduleRecords.length}</strong></div>
                      <div><span>Pending / in review</span><strong>{modulePendingCount}</strong></div>
                      <div><span>Completed / approved</span><strong>{moduleCompletedCount}</strong></div>
                      <div className="worker-net-pay"><span>Recorded financial value</span><strong>{formatModuleMoney(moduleAmountTotal)}</strong></div>
                      <p>Overview is calculated from the records currently shown in this module. Financial values are totals of saved amount, invoice total or purchase cost fields where available.</p>
                    </div>
                    {module.id === 'materials' && (() => {
                      const materialRows = workspaceRecords.filter((item) => item.record_type === 'materials')
                      const inventory = new Map()
                      materialRows.forEach((item) => {
                        const data = item.data || {}
                        const key = `${(item.title || '').trim().toLowerCase()}::${data.project || ''}`
                        const current = inventory.get(key) || { name: item.title, project: data.project || '', unit: data.unit || '', quantity: 0, reorderLevel: Number(data.reorder_level || 0), receivedQuantity: 0, receivedCost: 0, value: 0 }
                        const qty = Number(data.quantity || 0)
                        current.quantity += data.transaction_type === 'Issue' ? -qty : qty
                        current.unit = data.unit || current.unit
                        current.reorderLevel = Math.max(current.reorderLevel, Number(data.reorder_level || 0))
                        if (data.transaction_type !== 'Issue') {
                          current.receivedQuantity += qty
                          current.receivedCost += qty * Number(data.unit_cost || 0)
                        }
                        current.value = current.quantity > 0 && current.receivedQuantity > 0 ? current.quantity * (current.receivedCost / current.receivedQuantity) : 0
                        inventory.set(key, current)
                      })
                      const stock = [...inventory.values()]
                      const lowStock = stock.filter((item) => item.quantity <= item.reorderLevel)
                      const totalValue = stock.reduce((sum, item) => sum + item.value, 0)
                      const money = (value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      return (
                        <div className="worker-payroll-preview inventory-summary">
                          <div><span>Material types</span><strong>{stock.length}</strong></div>
                          <div><span>Total transactions</span><strong>{materialRows.length}</strong></div>
                          <div><span>Low-stock alerts</span><strong>{lowStock.length}</strong></div>
                          <div className="worker-net-pay"><span>Estimated stock value</span><strong>{money(totalValue)}</strong></div>
                          {stock.length > 0 && <div className="inventory-stock-list"><strong>Current stock</strong>{stock.map((item) => <p key={`${item.name}-${item.project}`}><b>{item.name}</b>{item.project ? ` · ${item.project}` : ''}: {item.quantity.toLocaleString()} {item.unit} {item.quantity <= item.reorderLevel ? ` — LOW STOCK (reorder at ${item.reorderLevel} ${item.unit})` : ''}</p>)}</div>}
                          <p>Purchases and opening stock increase available quantity. Issues reduce it. Stock adjustments add a positive correction. Use the same material name, project and unit consistently.</p>
                        </div>
                      )
                    })()}
                    {module.id === 'workers' && (() => {
                      const workers = workspaceRecords.filter((item) => item.record_type === 'workers')
                      const activeWorkers = workers.filter((item) => item.data?.status === 'Active').length
                      const attendanceRows = workspaceRecords.filter((item) => item.record_type === 'attendance')
                      const totalNet = workers.reduce((sum, worker) => {
                        const summary = getAttendanceSummary(workspaceRecords, worker.data?.worker_id || worker.id, worker.title, worker.data?.period_start, worker.data?.period_end)
                        const payroll = calculateWorkerPayroll(summary.entries.length ? { ...worker.data, days_worked: summary.daysWorked, hours_worked: summary.hoursWorked, overtime_hours: summary.overtimeHours } : worker.data)
                        return sum + payroll.netPay
                      }, 0)
                      const money = (value) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
                      return (
                        <div className="worker-payroll-preview" style={{ marginBottom: 18 }}>
                          <div><span>Total workers</span><strong>{workers.length}</strong></div>
                          <div><span>Active workers</span><strong>{activeWorkers}</strong></div>
                          <div><span>Attendance entries</span><strong>{attendanceRows.length}</strong></div>
                          <div className="worker-net-pay"><span>Current estimated payroll total</span><strong>{money(totalNet)}</strong></div>
                          <p>Attendance entries are linked to worker IDs. Add attendance in the Attendance module; payroll previews automatically use matching attendance dates when a pay-period range is set.</p>
                        </div>
                      )
                    })()}
                    <form className="operations-form" onSubmit={saveWorkspaceRecord}>
                      <h3>{recordEditingId ? 'Edit record' : `Add ${module.title} record`}</h3>
                      <div className="operations-form-grid">
                        {module.fields.map((field) => (
                          <label key={field}>
                            {fieldLabels[field] || field}
                            {module.id === 'attendance' && field === 'worker_id' ? (
                              <select value={recordForm.worker_id} required onChange={(e) => {
                                const selectedWorker = workspaceRecords.find((item) => item.record_type === 'workers' && (item.data?.worker_id || item.id) === e.target.value)
                                setRecordForm((previous) => ({ ...previous, worker_id: e.target.value, name: selectedWorker?.data?.name || '', project: selectedWorker?.data?.project || previous.project }))
                              }}>
                                <option value="">Select a worker</option>
                                {workspaceRecords.filter((item) => item.record_type === 'workers').map((worker) => (
                                  <option key={worker.id} value={worker.data?.worker_id || worker.id}>{worker.title}{worker.data?.worker_id ? ` · ${worker.data.worker_id}` : ''}</option>
                                ))}
                              </select>
                            ) : field === 'project' ? (
                              <select value={recordForm.project} onChange={(e) => updateRecordField(field, e.target.value)}>
                                <option value="">No project selected</option>
                                {projects.map((project) => <option key={project.id} value={project.name}>{project.name}</option>)}
                              </select>
                            ) : (['status','delivery_status','payment_status','weather','delay_status','transaction_type','wage_basis','shift','payment_method','priority','result','severity','risk_level','ppe_status','discipline','document_type','inspection_type','safety_type','expense_type','resource_type','permission_level','ownership_type','rental_basis','likelihood','bookmarked'].includes(field)) ? (
                              <select value={recordForm[field] ?? (field === 'status' ? (module.id === 'workers' ? 'Active' : module.id === 'attendance' ? 'Present' : 'Pending') : '')} onChange={(e) => updateRecordField(field, e.target.value)}>
                                {(field === 'status' && module.id === 'workers' ? ['Active','Inactive','On Leave'] : field === 'status' && module.id === 'attendance' ? ['Present','Absent','Half Day','Leave','Holiday'] : field === 'status' && module.id === 'equipment' ? ['Available','In Use','Under Maintenance','Out of Service'] : field === 'status' && module.id === 'invoices' ? ['Draft','Sent','Partially Paid','Paid','Overdue','Cancelled'] : field === 'status' && module.id === 'quotations' ? ['Draft','Sent','Approved','Rejected','Expired'] : field === 'status' && module.id === 'site_diary' ? ['Draft','Submitted','Reviewed'] : field === 'delivery_status' ? ['Ordered','Confirmed','Dispatched','Partially Delivered','Delivered','Cancelled'] : field === 'payment_status' ? ['Unpaid','Partially Paid','Paid','Overdue'] : field === 'weather' ? ['Sunny','Cloudy','Rainy','Windy','Other'] : field === 'delay_status' ? ['No Delay','Delayed'] : field === 'transaction_type' ? ['Opening Stock','Purchase','Issue','Adjustment'] : field === 'wage_basis' ? ['Daily','Monthly','Hourly'] : field === 'shift' ? ['Day','Night','General'] : field === 'payment_method' ? ['Cash','Bank Transfer','UPI','Cheque','Card','Other'] : field === 'priority' ? ['Low','Medium','High','Urgent'] : field === 'result' ? ['Pass','Fail','Conditional','Not Tested'] : field === 'severity' || field === 'risk_level' ? ['Low','Medium','High','Critical'] : field === 'ppe_status' ? ['Compliant','Partially Compliant','Non-Compliant','Not Checked'] : field === 'discipline' ? ['Civil','Structural','Architectural','Electrical','Mechanical','Plumbing','Fire & Safety','Other'] : field === 'document_type' ? ['Drawing','BIM Model','Specification','As-Built','Shop Drawing','Other'] : field === 'inspection_type' ? ['Material','Workmanship','Structural','Electrical','Plumbing','Safety','Other'] : field === 'safety_type' ? ['Inspection','Toolbox Talk','Hazard','Near Miss','Incident','Training'] : field === 'expense_type' ? ['Material','Labour','Equipment','Transport','Permit','Utilities','Other'] : field === 'resource_type' ? ['Note','Formula','Document','Video','Link','Course'] : field === 'permission_level' ? ['Admin','Manager','Engineer','Supervisor','Member','Viewer'] : field === 'ownership_type' ? ['Owned','Rented','Leased'] : field === 'rental_basis' ? ['Per hour','Per day','Per week','Per month'] : field === 'likelihood' ? ['Rare','Unlikely','Possible','Likely','Almost Certain'] : field === 'bookmarked' ? ['No','Yes'] : field === 'status' && module.id === 'team' ? ['Active','Inactive','Invited','Pending Approval'] : field === 'status' && module.id === 'clients' ? ['Lead','Active','Inactive','Completed'] : field === 'status' && module.id === 'quality' ? ['Pending','Scheduled','In Progress','Under Review','Approved','Rejected','Closed'] : field === 'status' && module.id === 'safety' ? ['Open','In Progress','Action Required','Resolved','Closed'] : field === 'status' && module.id === 'bim' ? ['Draft','Submitted','Under Review','Approved','Rejected','Superseded'] : ['Pending','In Progress','Completed','Approved','Rejected','On Hold','Paid','Unpaid','Available','Under Maintenance']).map((option) => <option key={option}>{option}</option>)}
                              </select>
                            ) : field === 'transaction_type' ? (
                              <select value={recordForm.transaction_type} onChange={(e) => updateRecordField(field, e.target.value)}>
                                <option value="Opening Stock">Opening stock</option>
                                <option value="Purchase">Purchase / received</option>
                                <option value="Issue">Issue / used on site</option>
                                <option value="Adjustment">Stock adjustment (add)</option>
                              </select>
                            ) : field === 'wage_basis' ? (
                              <select value={recordForm.wage_basis} onChange={(e) => updateRecordField(field, e.target.value)}>
                                <option value="Daily">Daily wage</option>
                                <option value="Monthly">Monthly salary</option>
                                <option value="Hourly">Hourly wage (8-hour day)</option>
                              </select>
                            ) : ['notes','address','responsibility','corrective_actions','acceptance_criteria','hazard_description','investigation_findings','first_aid_details','revision_notes','approval_comments','terms_conditions','work_completed','work_in_progress','issues','safety_observations','delay_reason','photo_links','document_links'].includes(field) ? (
                              <textarea rows="3" value={recordForm[field] ?? ''} onChange={(e) => updateRecordField(field, e.target.value)} placeholder={`Enter ${fieldLabels[field].toLowerCase()}`} />
                            ) : (
                              <input
                                type={['date','due_date','period_start','period_end','joining_date','actual_start','actual_finish','valid_until','maintenance_date','next_service_date','closure_date','incident_date','action_due_date','insurance_expiry','submission_date','issue_date'].includes(field) ? 'date' : ['amount','quantity','unit_cost','reorder_level','wage_rate','working_days','days_worked','hours_worked','overtime_hours','overtime_rate','advance','deductions','progress_percent','workers_present','tax_percent','tax_amount','total_amount','paid_amount','balance_amount','budget_amount','rental_cost','duration_days','purchase_cost','operating_hours','measured_value','duration_hours'].includes(field) ? 'number' : 'text'}
                                min={['amount','quantity','unit_cost','reorder_level','wage_rate','working_days','days_worked','hours_worked','overtime_hours','overtime_rate','advance','deductions','progress_percent','workers_present','tax_percent','tax_amount','total_amount','paid_amount','balance_amount','budget_amount','rental_cost','duration_days','purchase_cost','operating_hours','duration_hours'].includes(field) ? '0' : undefined}
                                step={['amount','quantity','unit_cost','reorder_level','wage_rate','working_days','days_worked','hours_worked','overtime_hours','overtime_rate','advance','deductions','progress_percent','workers_present','tax_percent','tax_amount','total_amount','paid_amount','balance_amount','budget_amount','rental_cost','duration_days','purchase_cost','operating_hours','measured_value','duration_hours'].includes(field) ? 'any' : undefined}
                                value={recordForm[field] ?? ''}
                                readOnly={module.id === 'workers' && field === 'worker_id' && Boolean(recordEditingId)}
                                onChange={(e) => updateRecordField(field, e.target.value)}
                                placeholder={field === 'salary_period' ? 'Example: December 2026' : `Enter ${fieldLabels[field].toLowerCase()}`}
                                required={field === 'name'}
                              />
                            )}
                          </label>
                        ))}
                      </div>
                      {module.id === 'workers' && (() => {
                        const attendance = getAttendanceSummary(workspaceRecords, recordForm.worker_id || (recordEditingId && workspaceRecords.find((item) => item.id === recordEditingId)?.id), recordForm.name, recordForm.period_start, recordForm.period_end)
                        const attendanceDriven = attendance.entries.length > 0
                        const payrollInput = attendanceDriven ? { ...recordForm, days_worked: attendance.daysWorked, hours_worked: attendance.hoursWorked, overtime_hours: attendance.overtimeHours } : recordForm
                        const payroll = calculateWorkerPayroll(payrollInput)
                        const money = (value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        return (
                          <div className="worker-payroll-preview">
                            <div>
                              <span>Estimated gross pay</span>
                              <strong>{money(payroll.grossPay)}</strong>
                            </div>
                            <div>
                              <span>Attendance in selected period</span>
                              <strong>{attendanceDriven ? `${attendance.daysWorked} days · ${attendance.hoursWorked} hrs` : 'Enter manually or record attendance'}</strong>
                            </div>
                            <div>
                              <span>Base pay</span>
                              <strong>{money(payroll.basePay)}</strong>
                            </div>
                            <div>
                              <span>Overtime pay</span>
                              <strong>{money(payroll.overtimePay)}</strong>
                            </div>
                            <div>
                              <span>Advances + deductions</span>
                              <strong>{money(payroll.advance + payroll.deductions)}</strong>
                            </div>
                            <div className="worker-net-pay">
                              <span>Estimated net pay</span>
                              <strong>{money(payroll.netPay)}</strong>
                            </div>
                            <p>{attendanceDriven ? 'Payroll is using saved attendance records for this worker and pay period.' : 'No matching attendance records yet; the manual days/hours fields are used.'} Formula: {recordForm.wage_basis === 'Monthly' ? 'monthly rate × attended days ÷ working days' : recordForm.wage_basis === 'Hourly' ? 'hourly rate × regular hours' : 'daily rate × attended days'} + overtime − advances − deductions.</p>
                          </div>
                        )
                      })()}
                      <div className="operations-form-actions">
                        <button className="primary-button" type="submit" disabled={recordSaving}>
                          {recordSaving ? 'Saving...' : recordEditingId ? 'Update Record' : 'Save Record'}
                        </button>
                        {recordEditingId && <button type="button" className="logout-button" onClick={resetRecordForm}>Cancel Edit</button>}
                      </div>
                    </form>
                    <div className="operations-records">
                      <div className="operations-records-heading">
                        <h3>Saved records</h3>
                        <input type="search" value={recordSearch} onChange={(e) => setRecordSearch(e.target.value)} placeholder={`Search ${module.title.toLowerCase()}...`} />
                      </div>
                      {recordsLoading ? <p>Loading records...</p> : moduleRecords.length === 0 ? (
                        <p className="operations-empty">No records yet. Add your first record using the form above.</p>
                      ) : moduleRecords.map((record) => (
                        <article className="operations-record-card" key={record.id}>
                          <div className="operations-record-top">
                            <h4>{record.title}</h4>
                            <span className="operations-status">{record.data?.status || 'Recorded'}</span>
                          </div>
                          <div className="operations-record-details">
                            {module.fields.filter((field) => field !== 'name' && record.data?.[field] !== '' && record.data?.[field] != null).map((field) => (
                              <p key={field}><strong>{fieldLabels[field]}:</strong> {['amount','unit_cost'].includes(field) ? `₹${Number(record.data[field]).toLocaleString('en-IN')}` : String(record.data[field])}</p>
                            ))}
                          </div>
                          {module.id === 'workers' && (() => {
                            const attendance = getAttendanceSummary(workspaceRecords, record.data?.worker_id || record.id, record.title, record.data?.period_start, record.data?.period_end)
                            const payroll = calculateWorkerPayroll(attendance.entries.length ? { ...record.data, days_worked: attendance.daysWorked, hours_worked: attendance.hoursWorked, overtime_hours: attendance.overtimeHours } : (record.data || {}))
                            return (
                              <div className="worker-payroll-saved">
                                <span>Estimated net pay · {attendance.entries.length ? `${attendance.daysWorked} attendance days` : 'manual attendance'}</span>
                                <strong>₹{payroll.netPay.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                              </div>
                            )
                          })()}
                          <div className="operations-record-actions">
                            <button type="button" onClick={() => editWorkspaceRecord(record)}>Edit</button>
                            <button type="button" onClick={() => deleteWorkspaceRecord(record)}>Delete</button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )
              })()}

              {activeQuickAction === 'Search Everything' && (
                <div>
                  <label>Search your workspace</label>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects, activities, categories and modules..."
                  />

                  <div className="search-results">
                    {[
                      ...modules.map((item) => ({
                        name: item.title,
                        type: 'Module',
                        searchableText: item.title
                      })),
                      ...projects.map((item) => ({
                        name: item.name,
                        type: 'Project',
                        project: item,
                        searchableText: [
                          item.name,
                          item.description,
                          item.project_type,
                          item.work_category,
                          item.status,
                          ...(item.work_activities || [])
                        ].filter(Boolean).join(' ')
                      }))
                    ]
                      .filter((item) =>
                        item.searchableText.toLowerCase().includes(searchQuery.trim().toLowerCase())
                      )
                      .map((item, index) => (
                        <button
                          key={`${item.type}-${item.name}-${index}`}
                          className="search-result-item"
                          onClick={() => {
                            if (item.type === 'Project') {
                              openQuickAction('My Projects')
                              setProjectSearch(item.name)
                            } else {
                              openModule(item.name)
                            }
                            setSearchQuery('')
                          }}
                        >
                          <strong>
                            {item.type === 'Project' ? '📁' : '📂'} {item.name}
                          </strong>
                          <span>
                            {item.type === 'Project'
                              ? `${item.project.project_type || 'Project'} · ${item.project.status}`
                              : 'Open module'}
                          </span>
                          <span>Open →</span>
                        </button>
                      ))}

                    {searchQuery.trim() &&
                      ![
                        ...modules.map((item) => item.title),
                        ...projects.map((item) => item.name)
                      ].some((name) => name.toLowerCase().includes(searchQuery.trim().toLowerCase())) &&
                      !projects.some((item) =>
                        [
                          item.description,
                          item.project_type,
                          item.work_category,
                          item.status,
                          ...(item.work_activities || [])
                        ].filter(Boolean).join(' ').toLowerCase().includes(searchQuery.trim().toLowerCase())
                      ) && <p>No matching results found.</p>}
                  </div>
                </div>
              )}
            </section>
          )}

          {!activeQuickAction && (
            <>
              <section className="recent-panel">
                <h2>📁 Recent Projects</h2>

                {recentProjects.length === 0 ? (
                  <p>No recent projects yet. Open a project to see it here.</p>
                ) : (
                  <div className="quick-buttons">
                    {recentProjects.map((project) => (
                      <button
                        key={project.id}
                        onClick={() => openProject(project)}
                      >
                        📁 {project.name} · {project.status}
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="recent-panel">
                <h2>🕘 Recently Used</h2>

                {recentItems.length === 0 ? (
                  <p>No recent items yet. Open a workspace module to see it here.</p>
                ) : (
                  <div className="quick-buttons">
                    {recentItems.map((item) => (
                      <button
                        key={item}
                        onClick={() => {
                          if (modules.some((module) => module.title === item)) {
                            openModule(item)
                          } else {
                            openQuickAction(item)
                          }
                        }}
                      >
                        ↗ {item}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          <footer className="dashboard-footer">
            BuildSphere Flex · Built for every engineering workflow.
          </footer>
        </main>

        <nav className="mobile-workspace-nav" aria-label="Workspace navigation">
          <button className={!activeQuickAction ? 'active' : ''} onClick={() => setActiveQuickAction('')}>⌂<span>Home</span></button>
          <button className={activeQuickAction === 'My Projects' ? 'active' : ''} onClick={() => openQuickAction('My Projects')}>📁<span>Projects</span></button>
          <button className={activeQuickAction === 'Engineering Tools' ? 'active' : ''} onClick={() => openQuickAction('Engineering Tools')}>🧮<span>Tools</span></button>
          <button className={activeQuickAction === 'Documents' ? 'active' : ''} onClick={() => openQuickAction('Documents')}>📄<span>Files</span></button>
          <button className={activeQuickAction === 'AI Assistant' ? 'active' : ''} onClick={() => openQuickAction('AI Assistant')}>🤖<span>AI</span></button>
        </nav>
      </div>
    )
  }

  if (authPage === 'welcome') {
    return (
      <main className="auth-page auth-welcome-page">
        <section className="auth-intro">
          <div className="brand">
            <span className="brand-icon">B</span>
            <span>BuildSphere <strong>Flex</strong></span>
          </div>

          <div className="intro-content">
            <p className="eyebrow">ONE WORKSPACE. ENDLESS POSSIBILITIES.</p>
            <h1>
              Your Workspace.<br />
              Your Tools.<br />
              Your Way.
            </h1>
            <p>
              A flexible engineering workspace to manage projects,
              create tools, organize documents and grow your workflow.
            </p>
            <div className="intro-features">
              <span>✓ Personalized workspace</span>
              <span>✓ Engineering tools</span>
              <span>✓ Smarter project management</span>
            </div>

            <div className="welcome-actions">
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  setMode('login')
                  setAuthPage('login')
                  clearMessages()
                }}
              >
                Get Started - Login
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={() => {
                  setMode('signup')
                  setAuthPage('signup')
                  clearMessages()
                }}
              >
                Create Account
              </button>
            </div>
          </div>

          <p className="intro-footer">Build better. Work smarter.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page auth-form-page">
      <section className="auth-panel">
        <div className="auth-box">
          <button
            className="auth-back-button"
            type="button"
            onClick={() => {
              setAuthPage('welcome')
              clearMessages()
            }}
          >
            ← Back to Welcome
          </button>

          <p className="eyebrow">
            {mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
          </p>

          <h2>
            {mode === 'login' ? 'Login to your account' : 'Create your account'}
          </h2>

          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Enter your details to access your workspace.'
              : 'Join BuildSphere Flex and create your workspace.'}
          </p>

          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <label>Full name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />

                <label>Profession</label>
                <select
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  required
                >
                  <option value="">Select your profession</option>
                  {professions.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </>
            )}

            <label>Email address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            {mode === 'signup' && (
              <>
                <label>Confirm password</label>
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </>
            )}

            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setAuthPage('signup')
                    clearMessages()
                  }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setAuthPage('login')
                    clearMessages()
                  }}
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
