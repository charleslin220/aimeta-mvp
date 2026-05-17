"use client";

import { useState } from "react";
import type { DecisionRule, VerificationStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { VerificationSummaryCard } from "@/components/verification-summary-card";

export function DecisionRulesPanel({
  rules,
  counts
}: {
  rules: DecisionRule[];
  counts: Record<VerificationStatus, number>;
}) {
  const [ruleText, setRuleText] = useState(rules.map((rule) => rule.content).join("\n\n"));
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Decision rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <label htmlFor="decision-rules" className="text-sm font-medium text-slate-700">
            Reviewer rules
          </label>
          <Textarea
            id="decision-rules"
            value={ruleText}
            onChange={(event) => {
              setRuleText(event.target.value);
              setSaved(false);
            }}
            className="min-h-64"
          />
          <Button
            type="button"
            onClick={() => {
              setSaved(true);
            }}
            className="w-full"
          >
            Save rules
          </Button>
          {saved ? <p className="text-xs text-emerald-700">Rules saved locally for this demo session.</p> : null}
        </CardContent>
      </Card>
      <VerificationSummaryCard counts={counts} />
    </div>
  );
}
