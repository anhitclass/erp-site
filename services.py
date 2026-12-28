"""Deterministic ERP assessment, blueprint and chat logic.

This replaces the JavaScript Code node in the original n8n starter workflow.
No external LLM or paid API is used.
"""

import re

EMAIL_RE = re.compile(r"[^\s@]+@[^\s@]+\.[^\s@]+")
PHONE_RE = re.compile(r"\+?[\d\s().-]+")

# Friendly wording for the audit's problem values (the values themselves stay unchanged for the API).
PROBLEM_LABELS = {
    "Production planning / WIP": "production planning and WIP",
    "Inventory / material planning": "inventory and material planning",
    "Approvals / follow-ups": "approvals and follow-ups",
    "Quality / inspection": "quality and inspection",
    "Maintenance / downtime": "maintenance and downtime",
    "MIS / dashboards / reporting": "MIS, dashboards and reporting",
    "Sales / order tracking": "sales and order tracking",
    "HR / attendance / payroll": "HR, attendance and payroll",
}


def text(value):
    return str(value or "")


def parse_contact(message):
    """Return ("email" | "phone", value) for a usable contact, or (None, value) when it is neither."""
    value = message.strip()
    if EMAIL_RE.fullmatch(value):
        return "email", value
    if PHONE_RE.fullmatch(value) and 8 <= len(re.sub(r"\D", "", value)) <= 15:
        return "phone", value
    return None, value


def chat_reply(asked_field, message, existing_lead):
    lead = dict(existing_lead)
    field = asked_field or "requirementType"
    replies = []
    completed = False

    if field == "requirementType":
        lead["requirementType"] = message
        next_field = "industry"
        reply = (
            "Understood. What kind of business is your existing ERP supporting?"
            if "improve" in message.lower()
            else "Great. What kind of business should the new ERP support?"
        )
        replies = ["Manufacturing", "Garments & Apparel", "Trading & Distribution", "Warehouse & Logistics"]
    elif field == "industry":
        lead["industry"] = message
        next_field = "problem"
        reply = (
            "What is the biggest gap in the current ERP that you want to fix first?"
            if "improve" in text(lead.get("requirementType")).lower()
            else "What is the biggest operational problem you want the new ERP to solve first?"
        )
        replies = ["Production planning", "Inventory visibility", "Approvals & follow-ups", "Quality & inspection", "MIS / reporting"]
    elif field == "problem":
        lead["problems"] = message
        next_field = "company"
        reply = "Got it. What is your company name?"
    elif field == "company":
        lead["company"] = message
        next_field = "name"
        reply = "And your name?"
    elif field == "name":
        lead["name"] = message
        next_field = "contact"
        reply = "Last step: share your work email or WhatsApp number so the ERP team can contact you."
    elif field == "contact":
        kind, value = parse_contact(message)
        if kind is None:
            # Ask again instead of saving something that cannot be used to reach the person.
            next_field = "contact"
            reply = (
                "That doesn't look like an email address or phone number. "
                "Please share a work email, or a WhatsApp number with country code."
            )
        else:
            lead[kind] = value
            next_field = "complete"
            completed = True
            reply = (
                f"Thank you{(' ' + lead['name']) if lead.get('name') else ''}. I have your requirement and contact "
                "details. The ERP solutions team can now follow up with you."
            )
    else:
        next_field = "complete"
        completed = True
        reply = "Your requirement has already been recorded. Thank you."

    result = {
        "reply": reply,
        "nextField": next_field,
        "quickReplies": replies,
        "completed": completed,
        "lead": lead,
    }
    if completed:
        result.update({
            "score": 82,
            "temperature": "Hot",
            "summary": f"Potential {lead.get('industry') or 'ERP'} opportunity focused on {lead.get('problems') or 'process automation'}.",
            "nextAction": "Review the requirement and schedule a discovery call.",
        })
    return result


def build_blueprint(p):
    requirement_type = text(p.get("requirementType") or "Need a new ERP")
    modules = p.get("modules") if isinstance(p.get("modules"), list) and p["modules"] else ["MIS & Dashboards"]
    platforms = p.get("platforms") if isinstance(p.get("platforms"), list) and p["platforms"] else ["Web ERP"]
    improving = requirement_type == "Improve existing ERP"
    workflow_selected = ("Workflow Automation" in platforms or "n8n / Workflow Automation" in platforms)

    architecture = []
    if "Web ERP" in platforms:
        architecture.append("Role-based Web ERP")
    if "Mobile App" in platforms:
        architecture.append("Mobile app for field and shop-floor users")
    if "AI Assistant" in platforms:
        architecture.append("AI assistant for search, reporting and decision support")
    if workflow_selected:
        architecture.append("Python-based workflow automation layer")
    if p.get("integrations"):
        architecture.append(f"Integration layer: {p['integrations']}")
    architecture.append("Existing ERP integration and modernization layer" if improving else "Central operational database with an API-first backend")

    priority_modules = modules[:5]
    opportunities = []
    opportunities_map = [
        ("Approvals & Workflow", "Auto-route approvals with reminders, escalation and an audit trail"),
        ("Production Planning", "Plan vs actual alerts and delivery-risk visibility"),
        ("Quality & Inspection", "Digital inspection, defect capture and exception notifications"),
        ("Inventory & Purchase", "Reorder and material-shortage triggers with supplier follow-up"),
        ("MIS & Dashboards", "Scheduled MIS, live dashboards and exception summaries"),
        ("HR & Attendance", "Attendance, leave and employee workflow automation"),
    ]
    for module, opportunity in opportunities_map:
        if module in modules:
            opportunities.append(opportunity)
    if "AI Assistant" in platforms:
        opportunities.append("Natural-language ERP queries and AI-assisted management summaries")
    if workflow_selected:
        opportunities.append("Cross-system notifications, emails, CRM and follow-up automation")
    if not opportunities:
        opportunities.append("Replace repetitive follow-up and duplicate entry with trigger-based workflows")

    first = " and ".join(priority_modules[:2]) or "core operational workflows"
    company = p.get("company") or "Your business"
    if improving:
        summary = (
            f"{company} should improve the existing ERP in focused layers rather than replace everything at once. "
            f"Start with {first}, then close the integration, mobile and automation gaps around the current system."
        )
    else:
        summary = (
            f"{company} is a good fit for a phased custom ERP. Start with {first} as the Phase 1 core, "
            "set up one operational data foundation, then expand into mobile, integrations and AI automation."
        )

    return {
        "blueprintType": "Existing ERP improvement" if improving else "New custom ERP",
        "summary": summary,
        "architecture": architecture,
        "priorityModules": priority_modules,
        "automationOpportunities": opportunities[:6],
        "roadmap": [
            {"phase": "Phase 0", "title": "Discovery and ERP blueprint", "detail": "Map users, current workflow, approvals, reports, master data and integration needs."},
            {"phase": "Phase 1", "title": f"Build {first}", "detail": "Close the highest-impact gaps while keeping the useful parts of the current ERP." if improving else "Build the highest-value modules, roles, dashboards and core transactions first."},
            {"phase": "Phase 2", "title": "Scale with mobile, integrations and AI", "detail": "Add secondary modules, mobile workflows, Python automation, integrations and AI-assisted reporting."},
        ],
        "nextAction": (
            "Run a 30-minute process and system-gap discovery session, then define the smallest high-impact improvement scope."
            if improving else
            "Run a 30-minute discovery session to validate users, workflows and the first ERP module to build. A one-module prototype concept can be discussed for serious requirements."
        ),
        "lead": p,
        "temperature": "Hot" if any(v in text(p.get("timeline")) for v in ("0-30", "1-3")) else "Warm",
    }


def build_audit(p):
    score = 52
    current = text(p.get("currentSystem"))
    data = text(p.get("dataAvailability"))
    workflow = text(p.get("workflowDependency"))
    if "Existing ERP" in current:
        score += 8
    if "Multiple disconnected" in current:
        score += 4
    if "Excel" in current:
        score += 2
    if "Centralized" in data:
        score += 16
    elif "Mostly digital" in data:
        score += 10
    elif "Mixed" in data:
        score += 4
    else:
        score -= 4
    if "documented" in workflow:
        score += 12
    elif "partly" in workflow:
        score += 6
    elif "manual approvals" in workflow:
        score -= 2
    if p.get("priority") == "High":
        score += 4
    score = max(35, min(92, score))

    problems = p.get("problems") if isinstance(p.get("problems"), list) else []
    module_map = {
        "Production planning / WIP": "Production Planning & WIP",
        "Inventory / material planning": "Inventory & Purchase",
        "Approvals / follow-ups": "Workflow & Approvals",
        "Quality / inspection": "Quality & Inspection",
        "Maintenance / downtime": "Maintenance",
        "MIS / dashboards / reporting": "MIS & Management Dashboards",
        "Sales / order tracking": "Sales & Order Tracking",
        "HR / attendance / payroll": "HR & Attendance",
    }
    recommended = []
    for i, problem in enumerate((problems or ["MIS / dashboards / reporting"])[:4]):
        label = PROBLEM_LABELS.get(problem, problem.lower())
        recommended.append({
            "phase": "Phase 1" if i < 2 else "Phase 2",
            "priority": "High" if i == 0 else "Recommended",
            "name": module_map.get(problem, problem),
            "reason": f"You flagged {label} as a current operational bottleneck.",
        })

    focus = ", then ".join(PROBLEM_LABELS.get(item, item) for item in problems[:2])
    if "Centralized" in data:
        data_score = 88
    elif "Mostly digital" in data:
        data_score = 72
    elif "Mixed" in data:
        data_score = 62
    else:
        data_score = 55

    return {
        "readinessScore": score,
        "maturityLevel": "Ready for focused implementation" if score >= 75 else "Ready with discovery" if score >= 60 else "Foundation work recommended",
        "opportunityLevel": "High-priority opportunity" if p.get("priority") == "High" else "Strong automation opportunity",
        "temperature": "Hot" if p.get("priority") == "High" else "Warm",
        "summary": f"{p.get('company') or 'Your business'} can benefit from a phased ERP approach focused first on {focus or 'operational visibility and workflow control'}.",
        "dimensions": [
            {"label": "Process readiness", "score": min(95, score + 4), "note": "How consistently work can be standardized before automation."},
            {"label": "Data foundation", "score": data_score, "note": "Availability and reliability of operational data."},
            {"label": "Workflow automation", "score": 86 if "documented" in workflow else 70 if "partly" in workflow else 52, "note": "Readiness to replace manual follow-up with system workflows."},
            {"label": "Implementation readiness", "score": score, "note": "Overall ability to begin a practical Phase 1 scope."},
        ],
        "recommendedModules": recommended,
        "valueLevers": ["Reduce manual follow-up and repeated data entry", "Create live management visibility", "Standardize approvals and accountability", "Build one operational source of truth"],
        "topRisks": ["Clean and validate master data before migration", "Confirm process owners for each workflow", "Keep the Phase 1 scope focused on measurable business pain"],
        "roadmap": [
            {"phase": "Phase 0", "duration": "1 to 2 weeks", "title": "Discovery and process mapping", "detail": "Map current workflows, owners, data sources and the highest-value automation opportunities."},
            {"phase": "Phase 1", "duration": "4 to 8 weeks", "title": "Core workflow implementation", "detail": "Implement the top-priority modules, approvals, dashboards and user roles."},
            {"phase": "Phase 2", "duration": "4 to 10 weeks", "title": "Scale, integrations and AI", "detail": "Add secondary modules, integrations, mobile workflows and AI-assisted reporting."},
        ],
        "nextAction": "Schedule a 30-minute discovery session to validate the Phase 1 scope and integration requirements.",
        "disclaimer": "This is an indicative rule-based readiness assessment for discovery and planning. Final scope, effort and commercial estimates need a detailed process review.",
        "lead": p,
    }
