import Header from '@/components/header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function OnboardingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-8 px-4 md:px-6 flex items-center justify-center">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl text-primary">Join LegalFind as a Professional</CardTitle>
              <CardDescription>
                Complete the steps below to create your profile and get discovered by clients.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="text-xl font-semibold font-headline">Step 1: Basic Information</h3>
                    <div className="mt-4 space-y-4">
                        <div>
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" placeholder="e.g., Priya Sharma" />
                        </div>
                        <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" placeholder="e.g., priya.sharma@example.com" />
                        </div>
                    </div>
                </div>
                 <div>
                    <h3 className="text-xl font-semibold font-headline">Step 2: Professional Details</h3>
                     <p className="text-muted-foreground text-sm mt-1">This section will include fields for specializations, experience, courts, and more.</p>
                </div>
                 <div>
                    <h3 className="text-xl font-semibold font-headline">Step 3: Verification</h3>
                     <p className="text-muted-foreground text-sm mt-1">Here you will upload your Bar Council Certificate for verification.</p>
                     <div className="mt-4">
                        <Label htmlFor="certificate">Bar Council Certificate</Label>
                        <Input id="certificate" type="file" />
                    </div>
                </div>
              <Button className="w-full">Proceed to Next Step</Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
