"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { usd } from "@/lib/format";

type MonthlyPoint = { month: string; spend: number; credits: number; count: number };
type CategoryPoint = { name: string; spend: number; count: number; points: number };

export function MonthlySpendChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <Card>
      <CardHeader title="Monthly spend" subtitle="Charges only (credits netted separately)" />
      <CardBody className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" fontSize={11} />
            <YAxis fontSize={11} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
            <Tooltip formatter={(v: number) => usd(v)} />
            <Bar dataKey="spend" fill="#094a8e" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}

export function CategoryChart({ data }: { data: CategoryPoint[] }) {
  const top = data.slice(0, 10);
  const palette = [
    "#094a8e", "#0a66c2", "#3b82f6", "#60a5fa", "#93c5fd",
    "#b68844", "#d6a668", "#eccc93", "#475569", "#94a3b8",
  ];
  return (
    <Card>
      <CardHeader title="Spend by category (top 10)" />
      <CardBody className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={top} layout="vertical" margin={{ left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" fontSize={11} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
            <YAxis type="category" dataKey="name" fontSize={10} width={160} />
            <Tooltip formatter={(v: number) => usd(v)} />
            <Bar dataKey="spend" radius={[0, 3, 3, 0]}>
              {top.map((_, i) => (
                <Cell key={i} fill={palette[i % palette.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}

export function BenefitValueChart({
  capturedValue,
  missedValue,
}: {
  capturedValue: number;
  missedValue: number;
}) {
  const data = [
    { name: "Captured", value: capturedValue },
    { name: "Missed", value: missedValue },
  ];
  return (
    <Card>
      <CardHeader title="Benefit value: captured vs missed" />
      <CardBody className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" fontSize={11} />
            <YAxis fontSize={11} tickFormatter={(v) => `$${v}`} />
            <Tooltip formatter={(v: number) => usd(v)} />
            <Legend />
            <Bar dataKey="value" name="USD">
              {data.map((_, i) => (
                <Cell key={i} fill={i === 0 ? "#059669" : "#d97706"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}
