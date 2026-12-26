import type { Professor } from './types';

export type TemplateKey = 'cold' | 'followup' | 'reply';

export function buildMailTemplate(
  prof: Professor,
  template: TemplateKey,
  senderName: string
): { subject: string; body: string } {
  if (template === 'followup') {
    return {
      subject: `Follow-up: Prospective PhD Applicant (Fall 2027) — ${prof.university}`,
      body: `Dear ${prof.name},

I wanted to kindly follow up on my previous note regarding PhD opportunities in ${prof.lab} at ${prof.university} for Fall 2027. I know this is a very busy period for admissions.

I remain strongly interested in your group's work on ${prof.tags.join(' and ')}. My updated Academic CV is attached for convenience.

Best regards,
${senderName}`,
    };
  }

  if (template === 'reply') {
    return {
      subject: `Updated Materials — ${prof.name} (${prof.university})`,
      body: `Dear ${prof.name},

Thank you for your reply and guidance. As requested, please find attached my updated proposal draft and verified academic transcript alongside my Academic CV.

Please let me know a convenient time next week for a brief introductory call.

Warm regards,
${senderName}`,
    };
  }

  // Cold outreach presets tailored to known Stitch professors
  if (prof.id === 'prof-hoefler') {
    return {
      subject: 'Prospective PhD Applicant (Fall 2027) — GPU Kernel & NCCL Overlap',
      body: `Dear Prof. Hoefler,

I am writing to express my strong interest in joining the Scalable Parallel Computing Laboratory (SPCL) at ETH Zurich as a PhD student starting Fall 2027.

I recently completed my BSc thesis on overlapping NCCL all-reduce collectives with custom Triton GPU kernels, achieving a 14% reduction in step latency on multi-node transformer training. Your recent work on communication-optimal distributed ML directly aligns with the systems bottlenecks I have been investigating.

I have attached my Academic CV (v4.1) for your review and would be grateful for a brief call if you are recruiting PhD students for the upcoming cycle.

Best regards,
${senderName}`,
    };
  }

  if (prof.id === 'prof-kwiatkowska') {
    return {
      subject: 'DPhil Research Proposal Draft — Safe Autonomous AI Verification',
      body: `Dear Prof. Kwiatkowska,

Thank you very much for your encouraging reply regarding a DPhil position in your group for Fall 2027.

As suggested, I have refined my 2-page research proposal focusing on probabilistic verification bounds for vision-language-action policies and attached it alongside my updated CV.

I would appreciate any feedback before submitting the formal Oxford portal application ahead of the Jan 05 deadline.

Warm regards,
${senderName}`,
    };
  }

  if (prof.id === 'prof-smaragdakis') {
    return {
      subject: 'MSc Transcript & 1-Page Telemetry Compression Note',
      body: `Dear Prof. Smaragdakis,

Following up on our earlier correspondence regarding the MSc/3TU transition track, I have attached my verified transcript and a concise 1-page note on sketch-based telemetry compression.

Please let me know a convenient time next week for a brief introductory call.

Best regards,
${senderName}`,
    };
  }

  return {
    subject: `Prospective PhD Applicant (Fall 2027) — ${prof.tags[0] || prof.lab}`,
    body: `Dear ${prof.name},

I am applying to the graduate program at ${prof.university} (${prof.department}) for Fall 2027 and am keen on your group's work on ${prof.tags.join(' and ') || prof.lab}.

I have attached my Academic CV for your consideration and would welcome the opportunity to discuss potential research directions if you are recruiting for the upcoming cycle.

Best regards,
${senderName}`,
  };
}
