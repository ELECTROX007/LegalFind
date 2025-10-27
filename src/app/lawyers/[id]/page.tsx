import { notFound } from 'next/navigation';
import Image from 'next/image';
import { lawyers } from '@/lib/data';
import Header from '@/components/header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, ShieldCheck, Briefcase, Languages, Scale, Phone, Mail, MapPin } from 'lucide-react';

export default function LawyerProfilePage({ params }: { params: { id: string } }) {
  const lawyer = lawyers.find((l) => l.id === parseInt(params.id, 10));

  if (!lawyer) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container mx-auto">
          <Card>
            <CardContent className="p-6 md:p-8">
              <div className="grid md:grid-cols-[200px_1fr] gap-8">
                <div className="flex flex-col items-center">
                  <Avatar className="h-40 w-40 border-4 border-primary/20">
                    <AvatarImage src={lawyer.avatarUrl} alt={lawyer.name} data-ai-hint="person portrait" />
                    <AvatarFallback className="text-5xl">{lawyer.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2 mt-4">
                    {lawyer.premium && (
                      <Badge className="bg-premium text-premium-foreground hover:bg-premium/80">
                        <Star className="h-3 w-3 mr-1" />
                        Premium
                      </Badge>
                    )}
                    {lawyer.verified && (
                      <Badge className="bg-success text-success-foreground hover:bg-success/80">
                        <ShieldCheck className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <Button className="w-full mt-6 bg-accent hover:bg-accent/90">Contact Now</Button>
                </div>
                <div>
                  <h1 className="text-4xl font-bold font-headline text-primary">{lawyer.name}</h1>
                  <p className="text-lg text-muted-foreground mt-1">{lawyer.specializations.join(' | ')}</p>

                  <div className="mt-6 border-t pt-6">
                    <h2 className="text-2xl font-semibold font-headline">About</h2>
                    <p className="mt-2 text-foreground/80 leading-relaxed">{lawyer.bio}</p>
                  </div>
                  
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="flex items-start gap-3">
                      <Briefcase className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <h4 className="font-semibold">Experience</h4>
                        <p className="text-muted-foreground">{lawyer.experience} years</p>
                      </div>
                    </div>
                     <div className="flex items-start gap-3">
                      <Languages className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <h4 className="font-semibold">Languages</h4>
                        <p className="text-muted-foreground">{lawyer.languages.join(', ')}</p>
                      </div>
                    </div>
                     <div className="flex items-start gap-3">
                      <Scale className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <h4 className="font-semibold">Courts</h4>
                        <p className="text-muted-foreground">{lawyer.courts.join(', ')}</p>
                      </div>
                    </div>
                     <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <h4 className="font-semibold">Location</h4>
                        <p className="text-muted-foreground">{lawyer.address}</p>
                      </div>
                    </div>
                  </div>
                   <div className="mt-6 border-t pt-6">
                     <h3 className="text-2xl font-semibold font-headline">Contact Information</h3>
                     <div className="mt-4 flex flex-col gap-3">
                       <div className="flex items-center gap-3">
                         <Phone className="h-5 w-5 text-primary"/>
                         <a href={`tel:${lawyer.contact.phone}`} className="text-muted-foreground hover:text-primary">{lawyer.contact.phone}</a>
                       </div>
                       <div className="flex items-center gap-3">
                         <Mail className="h-5 w-5 text-primary"/>
                         <a href={`mailto:${lawyer.contact.email}`} className="text-muted-foreground hover:text-primary">{lawyer.contact.email}</a>
                       </div>
                     </div>
                   </div>

                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
