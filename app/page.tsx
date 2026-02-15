'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Loader2,
  Send,
  ArrowRight,
  Clock,
  CheckCircle2,
  Target,
  FileText,
  CalendarDays,
  DollarSign,
  Settings,
  ChevronRight,
  Mail,
  AlertCircle,
  Users,
  Sparkles,
  ArrowLeft,
  Edit3,
  Check,
  Briefcase,
  Flag,
  Shield,
  Lightbulb,
  ListChecks,
  Ban,
  Layers,
  GitBranch
} from 'lucide-react'

// ---- Constants ----
const COORDINATOR_ID = '69922833cfecfd518fb693e2'
const BRIEF_GENERATOR_ID = '6992280b9ffc7f5ecb576a81'
const TIMELINE_PLANNER_ID = '699228199f2095e02f04f2e9'
const EMAIL_AGENT_ID = '6992284c27a60e649ff9e6d4'

const THEME_VARS: React.CSSProperties = {
  '--background': '160 35% 96%',
  '--foreground': '160 35% 8%',
  '--card': '160 30% 99%',
  '--card-foreground': '160 35% 8%',
  '--primary': '160 85% 35%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '160 30% 93%',
  '--secondary-foreground': '160 35% 12%',
  '--accent': '45 95% 50%',
  '--accent-foreground': '160 35% 12%',
  '--muted': '160 25% 90%',
  '--muted-foreground': '160 25% 40%',
  '--border': '160 28% 88%',
  '--input': '160 25% 85%',
  '--ring': '160 85% 35%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--radius': '0.875rem',
} as React.CSSProperties

const AGENTS = [
  { id: COORDINATOR_ID, name: 'Onboarding Coordinator', purpose: 'Guides discovery conversation and coordinates sub-agents' },
  { id: BRIEF_GENERATOR_ID, name: 'Brief Generator', purpose: 'Synthesizes requirements into structured project brief' },
  { id: TIMELINE_PLANNER_ID, name: 'Timeline Planner', purpose: 'Creates phased project timeline with milestones' },
  { id: EMAIL_AGENT_ID, name: 'Email Summary', purpose: 'Sends finalized brief and timeline via email' },
]

const PROGRESS_STAGES = ['Goals', 'Scope', 'Timeline', 'Budget', 'Details']

const GENERATE_BRIEF_PROMPT = "The client has completed the discovery conversation. Based on everything discussed, please generate the complete project brief and timeline. Coordinate with your sub-agents to produce: 1) A structured project brief with project_overview, objectives, scope_included, scope_excluded, deliverables, constraints, success_criteria, and key_assumptions. 2) A phased timeline with total_estimated_duration and phases (each with phase_number, phase_name, description, duration, milestones, and dependencies). Return the complete structured output."

// ---- Interfaces ----
interface ProjectBrief {
  project_overview?: string
  objectives?: string[]
  scope_included?: string[]
  scope_excluded?: string[]
  deliverables?: string[]
  constraints?: string[]
  success_criteria?: string[]
  key_assumptions?: string[]
}

interface TimelinePhase {
  phase_number?: number
  phase_name?: string
  description?: string
  duration?: string
  milestones?: string[]
  dependencies?: string[]
}

interface ProjectTimeline {
  total_estimated_duration?: string
  phases?: TimelinePhase[]
}

interface BriefData {
  project_brief?: ProjectBrief
  timeline?: ProjectTimeline
}

interface ChatMessage {
  role: 'assistant' | 'user'
  content: string
  timestamp: string
}

interface EmailResult {
  email_sent?: boolean
  recipient?: string
  subject?: string
  summary?: string
}

// ---- Sample Data ----
const SAMPLE_BRIEF: BriefData = {
  project_brief: {
    project_overview: 'Design and develop a modern e-commerce platform for a boutique fashion retailer, enabling online sales, inventory management, and customer engagement through a responsive web application.',
    objectives: [
      'Launch a fully functional e-commerce store within 3 months',
      'Achieve mobile-first responsive design for 60%+ mobile traffic',
      'Integrate with existing POS system for unified inventory',
      'Implement secure payment processing with Stripe',
      'Build customer accounts with order history and wishlists'
    ],
    scope_included: [
      'Custom responsive web design (desktop, tablet, mobile)',
      'Product catalog with categories, filtering, and search',
      'Shopping cart and checkout flow',
      'Stripe payment integration',
      'Customer account management',
      'Admin dashboard for inventory and order management',
      'Email notifications for orders and shipping'
    ],
    scope_excluded: [
      'Native mobile app development',
      'Physical POS hardware installation',
      'Content creation (product photography, copywriting)',
      'SEO and digital marketing campaigns',
      'Third-party marketplace integrations'
    ],
    deliverables: [
      'Figma design system and UI mockups',
      'Next.js frontend application',
      'Node.js/Express backend API',
      'PostgreSQL database schema and migrations',
      'Stripe payment integration',
      'Admin dashboard',
      'Technical documentation and deployment guide',
      'QA test suite and reports'
    ],
    constraints: [
      'Budget: $45,000 - $55,000',
      'Timeline: 12 weeks from kickoff to launch',
      'Must integrate with existing Shopify POS',
      'WCAG 2.1 AA accessibility compliance required',
      'Must support 500+ concurrent users at launch'
    ],
    success_criteria: [
      'Successful processing of test transactions end-to-end',
      'Page load times under 2 seconds on 4G connections',
      'Zero critical bugs at launch',
      '95% uptime SLA in first month',
      'Positive user acceptance testing from 10 beta testers'
    ],
    key_assumptions: [
      'Client will provide product data and images in agreed format',
      'Shopify POS API access will be available for integration',
      'Client designates a single point of contact for approvals',
      'Hosting infrastructure (Vercel + AWS) is pre-approved',
      'Third-party service accounts (Stripe, SendGrid) are client-owned'
    ]
  },
  timeline: {
    total_estimated_duration: '12 weeks',
    phases: [
      {
        phase_number: 1,
        phase_name: 'Discovery & Design',
        description: 'Finalize requirements, create wireframes, and build the complete design system in Figma.',
        duration: '2 weeks',
        milestones: ['Requirements document signed off', 'Wireframes approved', 'Design system complete'],
        dependencies: ['Client brand guidelines', 'Product category taxonomy']
      },
      {
        phase_number: 2,
        phase_name: 'Core Development',
        description: 'Build the frontend storefront, backend API, database, and integrate core e-commerce features.',
        duration: '4 weeks',
        milestones: ['Product catalog functional', 'Cart and checkout working', 'Admin dashboard MVP'],
        dependencies: ['Approved designs from Phase 1', 'Database schema finalized']
      },
      {
        phase_number: 3,
        phase_name: 'Integrations & Payments',
        description: 'Integrate Stripe payments, Shopify POS sync, email notifications, and customer accounts.',
        duration: '3 weeks',
        milestones: ['Stripe test payments successful', 'POS sync verified', 'Email notifications working'],
        dependencies: ['Core platform from Phase 2', 'Stripe and Shopify API credentials']
      },
      {
        phase_number: 4,
        phase_name: 'Testing & Launch',
        description: 'QA testing, performance optimization, user acceptance testing, and production deployment.',
        duration: '3 weeks',
        milestones: ['QA complete with zero critical bugs', 'UAT sign-off', 'Production launch'],
        dependencies: ['All integrations from Phase 3', 'Beta tester group assembled']
      }
    ]
  }
}

const SAMPLE_MESSAGES: ChatMessage[] = [
  { role: 'assistant', content: 'Welcome! I am your Client Onboarding Assistant. I will guide you through a structured discovery process to understand your project needs. Let us start with your goals. What is the primary purpose of this project, and what problem are you trying to solve?', timestamp: '10:00 AM' },
  { role: 'user', content: 'We need an e-commerce platform for our boutique fashion store. We currently only sell in-store and want to expand online.', timestamp: '10:01 AM' },
  { role: 'assistant', content: 'Great, an e-commerce expansion for a boutique fashion retailer. That gives us a clear direction. Can you tell me about your target audience and the scale you are envisioning? For example, how many products will you offer online, and do you have an existing customer base?', timestamp: '10:01 AM' },
  { role: 'user', content: 'We have about 200 products across 5 categories. Our in-store customer base is around 2,000 loyal customers. We expect about 500 concurrent users at peak times.', timestamp: '10:02 AM' },
  { role: 'assistant', content: 'That is a solid foundation. Now let us discuss scope. What specific features are must-haves for your launch? Think about things like payment processing, customer accounts, inventory management, and any integrations with your current systems.', timestamp: '10:03 AM' },
  { role: 'user', content: 'We need Stripe for payments, customer accounts with wishlists, and integration with our Shopify POS for inventory sync. Mobile-first design is critical since most of our traffic will be mobile.', timestamp: '10:04 AM' },
]

// ---- Helpers ----
function parseAgentResponse(result: any): { type: 'message'; message: string } | { type: 'brief'; data: BriefData } {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return { type: 'message' as const, message: data }
      }
    }
    if (data && typeof data === 'object' && (data.project_brief || data.timeline)) {
      return { type: 'brief' as const, data: data as BriefData }
    }
    const message = result?.response?.message || (typeof result?.response?.result === 'string' ? result.response.result : '') || 'No response received'
    return { type: 'message' as const, message: typeof message === 'string' ? message : JSON.stringify(message) }
  } catch {
    return { type: 'message' as const, message: 'Failed to parse response' }
  }
}

function parseEmailResponse(result: any): EmailResult {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return { email_sent: false, summary: data }
      }
    }
    return {
      email_sent: data?.email_sent ?? false,
      recipient: data?.recipient ?? '',
      subject: data?.subject ?? '',
      summary: data?.summary ?? ''
    }
  } catch {
    return { email_sent: false }
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getProgressIndex(messageCount: number): number {
  if (messageCount <= 2) return 0
  if (messageCount <= 4) return 1
  if (messageCount <= 6) return 2
  if (messageCount <= 8) return 3
  return 4
}

function getCurrentTimestamp(): string {
  const now = new Date()
  return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

// ---- Glass card class ----
const glassCard = "bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[0.875rem] shadow-md"

// ---- Sub-components ----

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className={`${glassCard} max-w-lg w-full p-10 text-center`}>
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'hsl(160 85% 35% / 0.1)' }}>
            <Briefcase className="w-8 h-8" style={{ color: 'hsl(160 85% 35%)' }} />
          </div>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight mb-3" style={{ color: 'hsl(160 35% 8%)' }}>
          Client Onboarding Assistant
        </h1>
        <p className="text-base leading-relaxed mb-2" style={{ color: 'hsl(160 25% 40%)' }}>
          Welcome to your guided project discovery experience. We will walk you through a structured conversation to understand your goals, scope, and requirements.
        </p>
        <p className="text-sm leading-relaxed mb-8" style={{ color: 'hsl(160 25% 40%)' }}>
          At the end, you will receive a comprehensive project brief and timeline, ready to share with your team.
        </p>
        <div className="mb-8">
          <Badge variant="secondary" className="py-1.5 px-4 text-sm" style={{ backgroundColor: 'hsl(160 30% 93%)', color: 'hsl(160 35% 12%)' }}>
            <Clock className="w-3.5 h-3.5 mr-1.5" />
            Estimated time: ~10 minutes
          </Badge>
        </div>
        <div>
          <Button
            onClick={onStart}
            size="lg"
            className="rounded-[0.875rem] px-8 py-3 text-base font-medium shadow-md transition-all duration-300 hover:shadow-lg"
            style={{ backgroundColor: 'hsl(160 85% 35%)', color: 'white' }}
          >
            Start Onboarding
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function ProgressBar({ messageCount }: { messageCount: number }) {
  const activeIndex = getProgressIndex(messageCount)
  const icons = [Target, Layers, CalendarDays, DollarSign, Settings]

  return (
    <div className="flex items-center justify-center gap-1 py-3 px-4">
      {PROGRESS_STAGES.map((stage, i) => {
        const Icon = icons[i]
        const isActive = i === activeIndex
        const isCompleted = i < activeIndex
        return (
          <React.Fragment key={stage}>
            {i > 0 && (
              <div className="h-0.5 w-6 sm:w-10 transition-colors duration-300" style={{ backgroundColor: isCompleted ? 'hsl(160 85% 35%)' : 'hsl(160 28% 88%)' }} />
            )}
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  backgroundColor: isCompleted ? 'hsl(160 85% 35%)' : isActive ? 'hsl(160 85% 35% / 0.15)' : 'hsl(160 25% 90%)',
                  color: isCompleted ? 'white' : isActive ? 'hsl(160 85% 35%)' : 'hsl(160 25% 40%)',
                  boxShadow: isActive ? '0 0 0 3px hsl(160 85% 35% / 0.2)' : 'none',
                }}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className="text-[10px] font-medium transition-colors duration-300" style={{ color: isActive ? 'hsl(160 85% 35%)' : isCompleted ? 'hsl(160 85% 35% / 0.7)' : 'hsl(160 25% 40%)' }}>
                {stage}
              </span>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[80%]`}>
        <div
          className={`px-4 py-3 text-sm leading-relaxed ${isUser ? 'rounded-[0.875rem] rounded-br-sm text-white' : `${glassCard} rounded-bl-sm`}`}
          style={isUser ? { backgroundColor: 'hsl(160 85% 35%)', color: 'white' } : { color: 'hsl(160 35% 8%)' }}
        >
          {renderMarkdown(message.content)}
        </div>
        <span className={`text-[10px] mt-1 block ${isUser ? 'text-right' : 'text-left'}`} style={{ color: 'hsl(160 25% 40%)' }}>
          {message.timestamp}
        </span>
      </div>
    </div>
  )
}

function ChatScreen({
  messages,
  input,
  setInput,
  onSend,
  onGenerateBrief,
  isLoading,
  isGenerating,
  scrollRef,
  activeAgentId,
}: {
  messages: ChatMessage[]
  input: string
  setInput: (v: string) => void
  onSend: () => void
  onGenerateBrief: () => void
  isLoading: boolean
  isGenerating: boolean
  scrollRef: React.RefObject<HTMLDivElement | null>
  activeAgentId: string | null
}) {
  const userMessageCount = messages.filter(m => m.role === 'user').length
  const showGenerateBtn = userMessageCount >= 3

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* Header */}
      <div className={`${glassCard} mx-4 mt-4 mb-2`}>
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: 'hsl(160 85% 35% / 0.1)' }}>
              <Sparkles className="w-5 h-5" style={{ color: 'hsl(160 85% 35%)' }} />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>Project Discovery</h2>
              <p className="text-[11px]" style={{ color: 'hsl(160 25% 40%)' }}>Onboarding Coordinator</p>
            </div>
          </div>
          <Badge variant="outline" className="text-[10px]" style={{ borderColor: 'hsl(160 85% 35% / 0.3)', color: 'hsl(160 85% 35%)' }}>
            <div className="w-1.5 h-1.5 rounded-full mr-1.5 animate-pulse" style={{ backgroundColor: 'hsl(160 85% 35%)' }} />
            Active
          </Badge>
        </div>
        <Separator />
        <ProgressBar messageCount={messages.length} />
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4">
        <div className="py-4 space-y-1">
          {messages.map((msg, i) => (
            <ChatBubble key={i} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className={`${glassCard} px-4 py-3 rounded-bl-sm`}>
                <div className="flex items-center gap-2 text-sm" style={{ color: 'hsl(160 25% 40%)' }}>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            </div>
          )}
          {isGenerating && (
            <div className="flex justify-center my-6">
              <div className={`${glassCard} px-6 py-4 text-center`}>
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" style={{ color: 'hsl(160 85% 35%)' }} />
                <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>Generating your project brief...</p>
                <p className="text-xs mt-1" style={{ color: 'hsl(160 25% 40%)' }}>Coordinating with Brief Generator and Timeline Planner</p>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Generate Brief CTA */}
      {showGenerateBtn && !isGenerating && (
        <div className="px-4 pb-2 flex justify-center">
          <Button
            onClick={onGenerateBrief}
            disabled={isLoading || isGenerating}
            className="rounded-full px-6 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:shadow-xl"
            style={{ backgroundColor: 'hsl(160 85% 35%)', color: 'white' }}
          >
            <FileText className="w-4 h-4 mr-2" />
            Generate Project Brief
          </Button>
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-4 pt-2">
        <div className={`${glassCard} p-2 flex items-center gap-2`}>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !isLoading) { e.preventDefault(); onSend() } }}
            placeholder="Type your message..."
            disabled={isLoading || isGenerating}
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
          />
          <Button
            onClick={onSend}
            disabled={!input.trim() || isLoading || isGenerating}
            size="icon"
            className="rounded-full w-9 h-9 shrink-0 shadow-sm transition-all duration-300"
            style={{ backgroundColor: 'hsl(160 85% 35%)', color: 'white' }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Agent Info */}
      <div className="px-4 pb-4">
        <AgentInfoPanel activeAgentId={activeAgentId} />
      </div>
    </div>
  )
}

function BriefSection({
  icon,
  title,
  items,
  emptyText
}: {
  icon: React.ReactNode
  title: string
  items?: string[]
  emptyText?: string
}) {
  const safeItems = Array.isArray(items) ? items : []
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-2.5">
        {icon}
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>{title}</h3>
      </div>
      {safeItems.length > 0 ? (
        <ul className="space-y-1.5 ml-1">
          {safeItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm leading-relaxed" style={{ color: 'hsl(160 35% 8% / 0.85)' }}>
              <ChevronRight className="w-3.5 h-3.5 mt-1 shrink-0" style={{ color: 'hsl(160 85% 35%)' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm italic ml-1" style={{ color: 'hsl(160 25% 40%)' }}>{emptyText || 'No items listed'}</p>
      )}
    </div>
  )
}

function TimelineEntry({ phase, isLast }: { phase: TimelinePhase; isLast: boolean }) {
  const safeMilestones = Array.isArray(phase?.milestones) ? phase.milestones : []
  const safeDependencies = Array.isArray(phase?.dependencies) ? phase.dependencies : []

  return (
    <div className="relative pl-8 pb-8 last:pb-0">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-[13px] top-8 bottom-0 w-0.5" style={{ backgroundColor: 'hsl(160 28% 88%)' }} />
      )}
      {/* Phase number badge */}
      <div className="absolute left-0 top-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shadow-sm" style={{ backgroundColor: 'hsl(160 85% 35%)', color: 'white' }}>
        {phase?.phase_number ?? '?'}
      </div>
      <div className={`${glassCard} p-4`}>
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
          <h4 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>
            {phase?.phase_name ?? 'Unnamed Phase'}
          </h4>
          <Badge variant="secondary" className="text-xs py-0.5 px-2" style={{ backgroundColor: 'hsl(160 30% 93%)', color: 'hsl(160 35% 12%)' }}>
            <Clock className="w-3 h-3 mr-1" />
            {phase?.duration ?? 'TBD'}
          </Badge>
        </div>
        <p className="text-sm leading-relaxed mb-3" style={{ color: 'hsl(160 35% 8% / 0.8)' }}>
          {phase?.description ?? ''}
        </p>
        {safeMilestones.length > 0 && (
          <div className="mb-2">
            <p className="text-xs font-medium mb-1 flex items-center gap-1" style={{ color: 'hsl(160 25% 40%)' }}>
              <Flag className="w-3 h-3" /> Milestones
            </p>
            <div className="flex flex-wrap gap-1.5">
              {safeMilestones.map((ms, i) => (
                <Badge key={i} variant="outline" className="text-[11px] py-0.5 font-normal" style={{ borderColor: 'hsl(160 85% 35% / 0.2)', color: 'hsl(160 35% 8% / 0.8)' }}>
                  <CheckCircle2 className="w-3 h-3 mr-1" style={{ color: 'hsl(160 85% 35%)' }} />
                  {ms}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {safeDependencies.length > 0 && (
          <div>
            <p className="text-xs font-medium mb-1 flex items-center gap-1" style={{ color: 'hsl(160 25% 40%)' }}>
              <Layers className="w-3 h-3" /> Dependencies
            </p>
            <div className="flex flex-wrap gap-1.5">
              {safeDependencies.map((dep, i) => (
                <Badge key={i} variant="outline" className="text-[11px] py-0.5 font-normal" style={{ borderColor: 'hsl(160 25% 90%)', color: 'hsl(160 25% 40%)' }}>
                  {dep}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ReviewScreen({
  briefData,
  onBack,
  onEditRequest,
  onSendEmail,
  isEditing,
  isSendingEmail,
  editInput,
  setEditInput,
  emailInput,
  setEmailInput,
  emailStatus,
  editError,
  activeAgentId,
}: {
  briefData: BriefData
  onBack: () => void
  onEditRequest: () => void
  onSendEmail: () => void
  isEditing: boolean
  isSendingEmail: boolean
  editInput: string
  setEditInput: (v: string) => void
  emailInput: string
  setEmailInput: (v: string) => void
  emailStatus: { type: 'success' | 'error'; message: string } | null
  editError: string | null
  activeAgentId: string | null
}) {
  const brief = briefData?.project_brief
  const timeline = briefData?.timeline
  const phases = Array.isArray(timeline?.phases) ? timeline.phases : []

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 px-4 pt-4 pb-2">
        <div className={`${glassCard} p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full w-8 h-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>Project Brief Review</h1>
              <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Review, edit, and confirm your project details</p>
            </div>
          </div>
          <Badge className="border-0 text-xs" style={{ backgroundColor: 'hsl(160 85% 35% / 0.1)', color: 'hsl(160 85% 35%)' }}>
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Generated
          </Badge>
        </div>
      </div>

      <div className="px-4 mt-2 max-w-4xl mx-auto">
        <Tabs defaultValue="brief" className="w-full">
          <TabsList className="w-full grid grid-cols-2 mb-4 rounded-[0.875rem] p-1" style={{ backgroundColor: 'hsl(160 25% 90% / 0.5)' }}>
            <TabsTrigger value="brief" className="rounded-[0.6rem] text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <FileText className="w-4 h-4 mr-1.5" />
              Project Brief
            </TabsTrigger>
            <TabsTrigger value="timeline" className="rounded-[0.6rem] text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <CalendarDays className="w-4 h-4 mr-1.5" />
              Timeline
            </TabsTrigger>
          </TabsList>

          <TabsContent value="brief" className="mt-0">
            <Card className={`${glassCard} border-0 mb-4`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <Briefcase className="w-5 h-5" style={{ color: 'hsl(160 85% 35%)' }} />
                  Project Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm leading-relaxed" style={{ color: 'hsl(160 35% 8% / 0.85)' }}>
                  {brief?.project_overview ? renderMarkdown(brief.project_overview) : (
                    <p className="italic" style={{ color: 'hsl(160 25% 40%)' }}>No overview provided</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className={`${glassCard} border-0 mb-4`}>
              <CardContent className="pt-6">
                <BriefSection
                  icon={<Target className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />}
                  title="Objectives"
                  items={brief?.objectives}
                  emptyText="No objectives defined"
                />
                <Separator className="my-4" />
                <BriefSection
                  icon={<ListChecks className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />}
                  title="Scope - Included"
                  items={brief?.scope_included}
                  emptyText="No included scope items"
                />
                <Separator className="my-4" />
                <BriefSection
                  icon={<Ban className="w-4 h-4" style={{ color: 'hsl(0 84% 60% / 0.7)' }} />}
                  title="Scope - Excluded"
                  items={brief?.scope_excluded}
                  emptyText="No excluded scope items"
                />
              </CardContent>
            </Card>

            <Card className={`${glassCard} border-0 mb-4`}>
              <CardContent className="pt-6">
                <BriefSection
                  icon={<FileText className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />}
                  title="Deliverables"
                  items={brief?.deliverables}
                  emptyText="No deliverables listed"
                />
                <Separator className="my-4" />
                <BriefSection
                  icon={<Shield className="w-4 h-4" style={{ color: 'hsl(45 95% 40%)' }} />}
                  title="Constraints"
                  items={brief?.constraints}
                  emptyText="No constraints listed"
                />
              </CardContent>
            </Card>

            <Card className={`${glassCard} border-0 mb-4`}>
              <CardContent className="pt-6">
                <BriefSection
                  icon={<CheckCircle2 className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />}
                  title="Success Criteria"
                  items={brief?.success_criteria}
                  emptyText="No success criteria defined"
                />
                <Separator className="my-4" />
                <BriefSection
                  icon={<Lightbulb className="w-4 h-4" style={{ color: 'hsl(45 95% 50%)' }} />}
                  title="Key Assumptions"
                  items={brief?.key_assumptions}
                  emptyText="No assumptions listed"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline" className="mt-0">
            {/* Total Duration */}
            <Card className={`${glassCard} border-0 mb-4`}>
              <CardContent className="pt-6 pb-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'hsl(160 85% 35% / 0.1)' }}>
                  <CalendarDays className="w-6 h-6" style={{ color: 'hsl(160 85% 35%)' }} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'hsl(160 25% 40%)' }}>Total Estimated Duration</p>
                  <p className="text-xl font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>
                    {timeline?.total_estimated_duration ?? 'TBD'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Phases */}
            <Card className={`${glassCard} border-0 mb-4`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <GitBranch className="w-5 h-5" style={{ color: 'hsl(160 85% 35%)' }} />
                  Project Phases
                </CardTitle>
              </CardHeader>
              <CardContent>
                {phases.length > 0 ? (
                  <div className="mt-2">
                    {phases.map((phase, i) => (
                      <TimelineEntry key={i} phase={phase} isLast={i === phases.length - 1} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm italic" style={{ color: 'hsl(160 25% 40%)' }}>No phases defined</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Request */}
        <Card className={`${glassCard} border-0 mb-4`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <Edit3 className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />
              Request Changes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs mb-3" style={{ color: 'hsl(160 25% 40%)' }}>
              Describe any adjustments you would like to the brief or timeline.
            </p>
            <Textarea
              value={editInput}
              onChange={(e) => setEditInput(e.target.value)}
              placeholder="e.g., Add a phase for user testing, extend the timeline by 2 weeks..."
              className="mb-3 min-h-[80px] rounded-[0.6rem] text-sm"
              style={{ backgroundColor: 'hsl(0 0% 100% / 0.5)', borderColor: 'hsl(160 28% 88% / 0.5)' }}
              disabled={isEditing}
            />
            {editError && (
              <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'hsl(0 84% 60%)' }}>
                <AlertCircle className="w-3.5 h-3.5" />
                {editError}
              </div>
            )}
            <Button
              onClick={onEditRequest}
              disabled={!editInput.trim() || isEditing}
              variant="outline"
              className="rounded-[0.6rem] text-sm"
              style={{ borderColor: 'hsl(160 85% 35% / 0.3)', color: 'hsl(160 85% 35%)' }}
            >
              {isEditing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4 mr-2" />
                  Submit Edit Request
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Send Email */}
        <Card className={`${glassCard} border-0 mb-4`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: 'hsl(160 85% 35%)' }} />
              Confirm and Send Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs mb-3" style={{ color: 'hsl(160 25% 40%)' }}>
              Send the finalized project brief and timeline to your team via email.
            </p>
            <Input
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter recipient email address"
              type="email"
              className="mb-3 rounded-[0.6rem] text-sm"
              style={{ backgroundColor: 'hsl(0 0% 100% / 0.5)', borderColor: 'hsl(160 28% 88% / 0.5)' }}
              disabled={isSendingEmail}
            />
            {emailStatus && (
              <div className="flex items-start gap-2 text-xs mb-3" style={{ color: emailStatus.type === 'success' ? 'hsl(160 85% 35%)' : 'hsl(0 84% 60%)' }}>
                {emailStatus.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
                <span>{emailStatus.message}</span>
              </div>
            )}
            <Button
              onClick={onSendEmail}
              disabled={!emailInput.trim() || isSendingEmail}
              className="rounded-[0.6rem] text-sm shadow-md transition-all duration-300"
              style={{ backgroundColor: 'hsl(160 85% 35%)', color: 'white' }}
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Confirm and Send Summary
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Agent Info */}
        <AgentInfoPanel activeAgentId={activeAgentId} />
      </div>
    </div>
  )
}

function AgentInfoPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className={`${glassCard} border-0`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'hsl(160 25% 40%)' }}>
          <Users className="w-3.5 h-3.5" />
          Powered by AI Agents
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {AGENTS.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className={`flex items-center gap-2.5 py-1.5 px-2 rounded-lg transition-colors duration-200`} style={isActive ? { backgroundColor: 'hsl(160 85% 35% / 0.05)' } : {}}>
                <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'animate-pulse' : ''}`} style={{ backgroundColor: isActive ? 'hsl(160 85% 35%)' : 'hsl(160 28% 88%)' }} />
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: isActive ? 'hsl(160 85% 35%)' : 'hsl(160 35% 8% / 0.7)' }}>{agent.name}</p>
                  <p className="text-[10px] truncate" style={{ color: 'hsl(160 25% 40%)' }}>{agent.purpose}</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ---- Main Page ----
export default function Page() {
  const [screen, setScreen] = useState<'welcome' | 'chat' | 'review'>('welcome')
  const [showSample, setShowSample] = useState(false)
  const [userId, setUserId] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [briefData, setBriefData] = useState<BriefData | null>(null)
  const [editInput, setEditInput] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [emailInput, setEmailInput] = useState('')
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setUserId(`user_${Math.random().toString(36).substring(2, 15)}`)
    setSessionId(`session_${Math.random().toString(36).substring(2, 15)}`)
  }, [])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading, isGenerating])

  const handleStart = useCallback(() => {
    setScreen('chat')
    const initialMessage: ChatMessage = {
      role: 'assistant',
      content: 'Welcome! I am your Client Onboarding Assistant. I will guide you through a structured discovery process to understand your project needs, define scope, and create a comprehensive brief. Let us begin -- what is the primary goal or vision for your project?',
      timestamp: getCurrentTimestamp()
    }
    setMessages([initialMessage])
  }, [])

  const handleSendMessage = useCallback(async () => {
    if (!chatInput.trim() || isLoading || isGenerating) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: chatInput.trim(),
      timestamp: getCurrentTimestamp()
    }
    setMessages(prev => [...prev, userMessage])
    const messageText = chatInput.trim()
    setChatInput('')
    setIsLoading(true)
    setActiveAgentId(COORDINATOR_ID)

    try {
      const result = await callAIAgent(messageText, COORDINATOR_ID, {
        user_id: userId,
        session_id: sessionId
      })

      const parsed = parseAgentResponse(result)
      if (parsed.type === 'message') {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: parsed.message,
          timestamp: getCurrentTimestamp()
        }
        setMessages(prev => [...prev, assistantMessage])
      } else if (parsed.type === 'brief') {
        setBriefData(parsed.data)
        setScreen('review')
      }
    } catch {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your message. Please try again.',
        timestamp: getCurrentTimestamp()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [chatInput, isLoading, isGenerating, userId, sessionId])

  const handleGenerateBrief = useCallback(async () => {
    setIsGenerating(true)
    setActiveAgentId(COORDINATOR_ID)

    try {
      const result = await callAIAgent(GENERATE_BRIEF_PROMPT, COORDINATOR_ID, {
        user_id: userId,
        session_id: sessionId
      })

      const parsed = parseAgentResponse(result)
      if (parsed.type === 'brief') {
        setBriefData(parsed.data)
        setScreen('review')
      } else {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch { /* ignore */ }
        }
        if (data && typeof data === 'object') {
          const possibleBrief: BriefData = {}
          if (data.project_brief) possibleBrief.project_brief = data.project_brief
          if (data.timeline) possibleBrief.timeline = data.timeline
          if (data.project_overview) {
            possibleBrief.project_brief = data as ProjectBrief
          }
          if (data.total_estimated_duration) {
            possibleBrief.timeline = data as ProjectTimeline
          }
          if (possibleBrief.project_brief || possibleBrief.timeline) {
            setBriefData(possibleBrief)
            setScreen('review')
            return
          }
        }
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: parsed.message || 'The brief is being generated. Please try again in a moment.',
          timestamp: getCurrentTimestamp()
        }
        setMessages(prev => [...prev, assistantMessage])
      }
    } catch {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'I encountered an error generating the brief. Please try again.',
        timestamp: getCurrentTimestamp()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [userId, sessionId])

  const handleEditRequest = useCallback(async () => {
    if (!editInput.trim() || isEditing) return
    setIsEditing(true)
    setEditError(null)
    setActiveAgentId(COORDINATOR_ID)

    const editMessage = `The client has requested the following changes to the project brief and timeline: "${editInput.trim()}". Please regenerate the complete project brief and timeline with these changes incorporated. Return the updated structured output with project_brief and timeline.`

    try {
      const result = await callAIAgent(editMessage, COORDINATOR_ID, {
        user_id: userId,
        session_id: sessionId
      })

      const parsed = parseAgentResponse(result)
      if (parsed.type === 'brief') {
        setBriefData(parsed.data)
        setEditInput('')
      } else {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch { /* ignore */ }
        }
        if (data && typeof data === 'object' && (data.project_brief || data.timeline)) {
          setBriefData(data as BriefData)
          setEditInput('')
        } else {
          setEditError(parsed.message || 'Could not update the brief. Please try rephrasing your request.')
        }
      }
    } catch {
      setEditError('Failed to process edit request. Please try again.')
    } finally {
      setIsEditing(false)
      setActiveAgentId(null)
    }
  }, [editInput, isEditing, userId, sessionId])

  const handleSendEmail = useCallback(async () => {
    if (!emailInput.trim() || isSendingEmail) return
    setIsSendingEmail(true)
    setEmailStatus(null)
    setActiveAgentId(EMAIL_AGENT_ID)

    const briefSummary = briefData ? JSON.stringify(briefData, null, 2) : 'No brief data available'
    const emailMessage = `Please send a project summary email to ${emailInput.trim()}. Here is the complete project brief and timeline to include:\n\n${briefSummary}`

    try {
      const result = await callAIAgent(emailMessage, EMAIL_AGENT_ID, {
        user_id: userId,
        session_id: sessionId
      })

      const emailResult = parseEmailResponse(result)
      if (emailResult.email_sent) {
        setEmailStatus({
          type: 'success',
          message: `Email successfully sent to ${emailResult.recipient || emailInput.trim()}. Subject: ${emailResult.subject || 'Project Brief Summary'}`
        })
      } else {
        const summaryText = emailResult.summary || ''
        if (summaryText) {
          setEmailStatus({
            type: 'success',
            message: `Summary prepared for ${emailInput.trim()}. ${summaryText.length > 100 ? summaryText.substring(0, 100) + '...' : summaryText}`
          })
        } else {
          setEmailStatus({
            type: 'error',
            message: 'Email could not be sent. Please verify the email address and try again.'
          })
        }
      }
    } catch {
      setEmailStatus({
        type: 'error',
        message: 'Failed to send email. Please try again.'
      })
    } finally {
      setIsSendingEmail(false)
      setActiveAgentId(null)
    }
  }, [emailInput, isSendingEmail, briefData, userId, sessionId])

  const handleBackToChat = useCallback(() => {
    setScreen('chat')
  }, [])

  // Sample data toggle effect
  useEffect(() => {
    if (showSample) {
      if (screen === 'welcome') {
        setMessages(SAMPLE_MESSAGES)
        setBriefData(SAMPLE_BRIEF)
        setScreen('review')
      } else if (screen === 'chat' && messages.length <= 1) {
        setMessages(SAMPLE_MESSAGES)
      }
    }
  }, [showSample, screen, messages.length])

  return (
    <div
      style={{
        ...THEME_VARS,
        background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)',
        minHeight: '100vh',
        letterSpacing: '-0.01em',
        lineHeight: '1.55',
      }}
      className="font-sans"
    >
      {/* Sample Data Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`${glassCard} flex items-center gap-2.5 px-3 py-2`}>
          <label htmlFor="sample-toggle" className="text-xs font-medium cursor-pointer whitespace-nowrap" style={{ color: 'hsl(160 25% 40%)' }}>
            Sample Data
          </label>
          <Switch
            id="sample-toggle"
            checked={showSample}
            onCheckedChange={(checked) => {
              setShowSample(checked)
              if (!checked) {
                setMessages([])
                setBriefData(null)
                setScreen('welcome')
                setEmailStatus(null)
                setEditInput('')
                setEditError(null)
                setEmailInput('')
              }
            }}
          />
        </div>
      </div>

      {screen === 'welcome' && (
        <WelcomeScreen onStart={handleStart} />
      )}

      {screen === 'chat' && (
        <ChatScreen
          messages={messages}
          input={chatInput}
          setInput={setChatInput}
          onSend={handleSendMessage}
          onGenerateBrief={handleGenerateBrief}
          isLoading={isLoading}
          isGenerating={isGenerating}
          scrollRef={scrollRef}
          activeAgentId={activeAgentId}
        />
      )}

      {screen === 'review' && briefData && (
        <ReviewScreen
          briefData={briefData}
          onBack={handleBackToChat}
          onEditRequest={handleEditRequest}
          onSendEmail={handleSendEmail}
          isEditing={isEditing}
          isSendingEmail={isSendingEmail}
          editInput={editInput}
          setEditInput={setEditInput}
          emailInput={emailInput}
          setEmailInput={setEmailInput}
          emailStatus={emailStatus}
          editError={editError}
          activeAgentId={activeAgentId}
        />
      )}
    </div>
  )
}
