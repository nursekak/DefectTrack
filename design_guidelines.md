# Design Guidelines: Construction Defect Management System

## Design Approach: Material Design 3 Foundation

**Rationale**: This enterprise productivity application requires a proven design system optimized for data-dense interfaces, complex forms, and workflow management. Material Design 3 provides robust components for tables, forms, dashboards, and status indicators while maintaining professional aesthetics suitable for construction industry stakeholders.

**Key Principles**:
- **Data First**: Maximize information density without clutter
- **Workflow Clarity**: Clear visual hierarchy for status progression and task assignment
- **Professional Authority**: Industrial aesthetic that builds trust with construction professionals
- **Efficient Navigation**: Quick access to critical functions (create defect, search, reports)

---

## Color Palette

### Light Mode
- **Primary**: 211 100% 35% (Deep construction blue - authority and trust)
- **Primary Container**: 211 100% 90% (Light blue backgrounds for cards)
- **Secondary**: 24 6% 20% (Charcoal gray - industrial strength)
- **Surface**: 0 0% 98% (Off-white backgrounds)
- **Surface Variant**: 220 14% 96% (Subtle gray for secondary surfaces)
- **Error**: 0 72% 51% (Critical defect indicators)
- **Warning**: 38 92% 50% (Medium priority alerts)
- **Success**: 142 71% 45% (Completed status)

### Dark Mode
- **Primary**: 211 80% 60% (Lighter blue for contrast)
- **Primary Container**: 211 80% 25% (Dark blue containers)
- **Secondary**: 24 6% 80% (Light gray text)
- **Surface**: 220 15% 12% (Dark background)
- **Surface Variant**: 220 12% 18% (Elevated surfaces)
- **Error**: 0 72% 65%
- **Warning**: 38 92% 60%
- **Success**: 142 71% 55%

### Status Indicators
- **New**: 280 60% 55% (Purple)
- **In Progress**: 211 100% 50% (Blue)
- **Review**: 38 92% 50% (Amber)
- **Closed**: 142 71% 45% (Green)
- **Cancelled**: 0 0% 60% (Gray)

---

## Typography

**Font Family**: 
- Primary: 'Inter' (excellent Cyrillic support, professional readability)
- Monospace: 'JetBrains Mono' (for IDs, technical data)

**Scale**:
- **H1**: 32px / 700 (Page titles, project names)
- **H2**: 24px / 600 (Section headers, defect titles)
- **H3**: 20px / 600 (Card headers, subsections)
- **Body Large**: 16px / 400 (Main content, form labels)
- **Body**: 14px / 400 (Table content, descriptions)
- **Caption**: 12px / 400 (Metadata, timestamps)

**Line Heights**: 1.5 for body text, 1.3 for headings

---

## Layout System

**Spacing Units**: Use Tailwind's 4px base unit consistently
- **Common spacing**: 2, 4, 6, 8, 12, 16 (p-2, p-4, p-6, p-8, p-12, p-16)
- **Component spacing**: 4, 6, 8 (between elements within cards/forms)
- **Section spacing**: 12, 16, 24 (between major sections)

**Grid System**:
- **Sidebar**: 280px fixed width navigation (lg:w-70)
- **Main Content**: Flexible with max-w-7xl container
- **Cards/Forms**: max-w-4xl for optimal form readability
- **Tables**: Full width within container with horizontal scroll

**Breakpoints**: 
- Mobile: < 768px (single column, collapsible sidebar)
- Tablet: 768px - 1024px (adaptive layouts)
- Desktop: > 1024px (full multi-column layouts)

---

## Component Library

### Navigation
- **Top Bar**: Fixed header (h-16) with logo, project selector, notifications, user menu
- **Sidebar**: Fixed left navigation (w-70) with collapsible sections for Projects, Defects, Reports, Settings
- **Breadcrumbs**: Show hierarchy (Projects > Building A > Floor 3 > Defect #142)

### Data Display
- **Tables**: Striped rows (alternate bg-gray-50/bg-white), sticky headers, sortable columns, row actions menu
- **Cards**: Elevated shadow (shadow-md), rounded corners (rounded-lg), p-6 padding
- **Status Badges**: Rounded-full, px-3 py-1, color-coded by status
- **Priority Indicators**: Icon + color (High: red triangle, Medium: yellow circle, Low: blue dash)

### Forms
- **Input Fields**: Border with focus ring, h-12 height, rounded-md, clear labels above fields
- **Select Dropdowns**: Searchable for user/project assignment, show avatars for users
- **Date Pickers**: Calendar overlay with range selection for deadlines
- **File Upload**: Drag-drop zone with preview thumbnails, max file size indicator
- **Rich Text Editor**: For defect descriptions and comments (simple toolbar: bold, italic, lists, links)

### Interactive Elements
- **Primary Button**: Filled with primary color, h-10, rounded-md, px-6
- **Secondary Button**: Outlined, h-10, rounded-md, px-6
- **Icon Buttons**: Square (h-10 w-10), rounded-md, hover bg-gray-100
- **FAB**: Fixed bottom-right for "Create New Defect" (rounded-full, w-14 h-14)

### Dashboards
- **Metric Cards**: Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-4), large numbers with trend indicators
- **Charts**: Bar charts for defect counts by status, line charts for timeline trends, pie charts for priority distribution
- **Filters Panel**: Collapsible left panel with checkboxes for status, priority, assignee, date range

### Overlays
- **Modal Dialogs**: Centered overlay (max-w-2xl), blur backdrop, slide-in animation
- **Side Panels**: Slide from right for defect details (w-96 lg:w-1/3), show full history and comments
- **Toast Notifications**: Top-right corner, auto-dismiss after 5s, color-coded by type

---

## Images

No hero images required - this is an enterprise application focused on data and workflows. Images are used contextually:

- **Defect Attachments**: User-uploaded photos displayed in gallery grid (grid-cols-2 md:grid-cols-3) within defect details
- **User Avatars**: 32px circles in headers, 24px in tables, default initials if no photo
- **Empty States**: Simple illustrations for "No defects found", "No projects yet" (max-w-xs, centered)
- **Project Thumbnails**: Optional 16:9 ratio images in project cards (if uploaded)

---

## Animation Guidelines

**Minimal Motion**:
- Page transitions: Simple fade (150ms)
- Modal open/close: Scale + fade (200ms)
- Dropdown menus: Slide down (150ms)
- Button hover: Background color transition (100ms)
- **No**: Parallax, scroll-triggered animations, complex page transitions

---

## Critical Implementation Notes

1. **Data Tables**: Implement virtual scrolling for tables with 100+ rows for performance
2. **Search**: Real-time search with debounce (300ms), highlight matching text
3. **Attachments**: Show loading progress bar during upload, thumbnail previews
4. **Comments**: Threaded view with timestamps, show author avatar and role
5. **Status Workflow**: Visual stepper showing progression (New → In Progress → Review → Closed)
6. **Dark Mode**: Consistent across ALL components including forms, modals, tables