"use client";
import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { useInboxStore } from './inboxStore';

export default function AnalyticsTab() {
    const {
        analytics,
        loadingAnalytics,
        fetchAnalytics,
        chatbot
    } = useInboxStore();

    useEffect(() => {
        if (chatbot?.id) {
            fetchAnalytics();
        }
    }, [chatbot?.id, fetchAnalytics]);

    const formatCost = (cost: number) => {
        if (cost === 0) return '$0.00';
        if (cost < 0.01) return `$${cost.toFixed(6)}`;
        return `$${cost.toFixed(4)}`;
    };

    const calculatedCost = (analytics?.totalTokens || 0) * (0.15 / 1000000);

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10">
            <div className="max-w-7xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Analytics Dashboard</h1>
                    <p className="text-xs text-muted-foreground font-medium">Monitor performance, token metrics, and user conversations.</p>
                </div>

                {loadingAnalytics ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <>
                        {/* Stats grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Total Tokens</p>
                                    <h3 className="text-xl font-black mt-1 text-indigo-600">{(analytics?.totalTokens || 0).toLocaleString()}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Estimated Cost</p>
                                    <h3 className="text-xl font-black mt-1 text-rose-600">{formatCost(calculatedCost)}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Conversations</p>
                                    <h3 className="text-xl font-black mt-1 text-emerald-600">{analytics?.totalConversations || 0}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Total Messages</p>
                                    <h3 className="text-xl font-black mt-1 text-sky-600">{analytics?.totalMessages || 0}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Avg Tokens/Msg</p>
                                    <h3 className="text-xl font-black mt-1 text-amber-600">{analytics?.avgTokensPerMessage || 0}</h3>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Token Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Token Consumption Over Time</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[250px] w-full pt-4">
                                {(!analytics?.tokenUsageData || analytics.tokenUsageData.length === 0) ? (
                                    <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                        No activity data recorded yet.
                                    </div>
                               ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={analytics.tokenUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 10 }} />
                                            <Tooltip />
                                            <Area type="monotone" dataKey="value" name="Tokens" stroke="#4f46e5" fillOpacity={1} fill="url(#colorTokens)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                            </CardContent>
                        </Card>

                        {/* Breakdown */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">Traffic Ratios</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-xs">
                                    <div className="flex justify-between border-b pb-1">
                                        <span>User Input Lines</span>
                                        <span className="font-bold">{analytics?.userMessages || 0} messages</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Model Outputs</span>
                                        <span className="font-bold">{analytics?.modelMessages || 0} responses</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Telemetry Messages</span>
                                        <span className="font-bold">{analytics?.messageCount || 0} tracked</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">Inbox Statistics</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-xs">
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Average Exchange Depth</span>
                                        <span className="font-bold">{analytics?.avgMessagesPerConversation || 0} messages/chat</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Most Recent Live Activity</span>
                                        <span className="font-bold">{analytics?.lastActivity ? new Date(analytics.lastActivity).toLocaleDateString() : 'None'}</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">Cost & Model Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-xs">
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Active AI Model</span>
                                        <span className="font-bold text-indigo-500">Gemini 3.1 Flash Lite</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Blended Rate</span>
                                        <span className="font-bold">$0.15 / 1M tokens</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-1">
                                        <span>Total Estimated Spend</span>
                                        <span className="font-black text-rose-500">{formatCost(calculatedCost)}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
