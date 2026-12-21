import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Braces, FileImage, Gauge, Globe, Image as ImageIcon, Layers, Network, Activity, QrCode, Shrink, User } from 'lucide-react'

export const categories = ['All', 'PDF', 'Images', 'Video & Audio', 'Network', 'Text', 'Security', 'Dev', 'Calculators'] as const
export type Category = (typeof categories)[number]

export type ToolMode = 'client' | 'edge'

export interface Tool {
  slug: string
  name: string
  shortDescription: string
  category: Category
  keywords: string[]
  icon: LucideIcon
  mode: ToolMode
  component: () => Promise<{ default: ComponentType }>
}

/** Single source of truth for the tool directory: routing, search, and lazy loading. */
export const tools: Tool[] = [
  {
    slug: 'webp-to-png',
    name: 'WebP to PNG',
    shortDescription: 'Convert WebP images to PNG.',
    category: 'Images',
    keywords: ['convert', 'image', 'png', 'webp', 'jpg', 'jpeg', 'avif', 'format'],
    icon: ImageIcon,
    mode: 'client',
    component: () => import('../tools/webp-to-png'),
  },
  {
    slug: 'image-compress',
    name: 'Image Compressor',
    shortDescription: 'Make image files smaller.',
    category: 'Images',
    keywords: ['compress', 'image', 'size', 'optimize', 'quality'],
    icon: Shrink,
    mode: 'client',
    component: () => import('../tools/image-compress'),
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    shortDescription: 'Convert images to a single PDF.',
    category: 'PDF',
    keywords: ['image', 'jpg', 'png', 'pdf', 'convert', 'combine'],
    icon: FileImage,
    mode: 'client',
    component: () => import('../tools/image-to-pdf'),
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    shortDescription: 'Combine PDFs into one file.',
    category: 'PDF',
    keywords: ['pdf', 'merge', 'combine', 'join', 'documents'],
    icon: Layers,
    mode: 'client',
    component: () => import('../tools/merge-pdf'),
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    shortDescription: 'Format and tidy up JSON.',
    category: 'Dev',
    keywords: ['json', 'format', 'beautify', 'minify', 'validate', 'pretty'],
    icon: Braces,
    mode: 'client',
    component: () => import('../tools/json-formatter'),
  },
  {
    slug: 'speed-test',
    name: 'Internet Speed Test',
    shortDescription: 'Measure your connection speed.',
    category: 'Network',
    keywords: ['speed', 'internet', 'bandwidth', 'ping', 'download', 'upload', 'latency'],
    icon: Gauge,
    mode: 'edge',
    component: () => import('../tools/speed-test'),
  },
  {
    slug: 'domain-check',
    name: 'Domain Checker',
    shortDescription: 'Look up domain registration.',
    category: 'Network',
    keywords: ['domain', 'rdap', 'whois', 'availability', 'registration'],
    icon: Globe,
    mode: 'edge',
    component: () => import('../tools/domain-check'),
  },
  {
    slug: 'username-check',
    name: 'Username Checker',
    shortDescription: 'Check a handle across platforms.',
    category: 'Network',
    keywords: ['username', 'handle', 'profile', 'availability', 'name'],
    icon: User,
    mode: 'edge',
    component: () => import('../tools/username-check'),
  },
  {
    slug: 'dns-lookup',
    name: 'DNS Lookup',
    shortDescription: 'Inspect A, AAAA, MX, TXT & more records.',
    category: 'Network',
    keywords: ['dns', 'lookup', 'records', 'a', 'aaaa', 'cname', 'mx', 'txt', 'ns', 'resolver'],
    icon: Network,
    mode: 'edge',
    component: () => import('../tools/dns-lookup'),
  },
  {
    slug: 'http-status',
    name: 'HTTP Status Checker',
    shortDescription: 'Check any URL’s status and redirects.',
    category: 'Network',
    keywords: ['http', 'status', 'url', 'redirect', 'headers', 'uptime', 'response'],
    icon: Activity,
    mode: 'edge',
    component: () => import('../tools/http-status'),
  },
  {
    slug: 'qr-generator',
    name: 'QR Generator',
    shortDescription: 'Generate PNG & SVG QR codes.',
    category: 'Text',
    keywords: ['qr', 'code', 'barcode', 'link', 'url', 'generate'],
    icon: QrCode,
    mode: 'client',
    component: () => import('../tools/qr-generator'),
  },
]

export function findTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug)
}
