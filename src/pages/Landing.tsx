import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Users, Egg, Gem, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export function Landing() {
  const { user } = useAuth();

  const features = [
    {
      icon: Flame,
      title: 'Dragon Management',
      description: 'Track and manage your dragon collection across multiple servers with detailed stats and genetics.',
    },
    {
      icon: Egg,
      title: 'Nest Tracking',
      description: 'Monitor breeding pairs, egg genetics, and hatch times with our comprehensive nest system.',
    },
    {
      icon: Gem,
      title: 'Crystal Spawns',
      description: 'Real-time community tracking of crystal spawns across all seven colors.',
    },
    {
      icon: Shield,
      title: 'Clan Management',
      description: 'Create and manage your clan with hierarchical roles and member coordination.',
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Connect with other players, share information, and build the ultimate dragon empire.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-background to-blue-900/20" />
        <div className="absolute inset-0 bg-[url('/dragon-pattern.svg')] opacity-5" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              Day of Dragons
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              The ultimate companion app for dragon breeders and clan leaders
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {user ? (
                <Link to="/servers">
                  <Button size="lg" className="text-lg">
                    Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <Link to="/auth">
                  <Button size="lg" className="text-lg">
                    Get Started <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              )}
              <a href="https://discord.gg/dayofdragons" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="text-lg">
                  Join Discord
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-card/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-muted-foreground">
              Powerful tools for the Day of Dragons community
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
              >
                <feature.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Species Showcase */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Seven Legendary Species
            </h2>
            <p className="text-xl text-muted-foreground">
              Track genetics and breeding for all dragon types
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Inferno Ravager', color: 'from-orange-500 to-red-600' },
              { name: 'Flamme Stalker', color: 'from-yellow-500 to-orange-600' },
              { name: 'Biolumin', color: 'from-cyan-500 to-blue-600' },
              { name: 'Broodwatcher', color: 'from-green-500 to-emerald-600' },
              { name: 'Blitz Striker', color: 'from-blue-500 to-indigo-600' },
              { name: 'Shadow Scale', color: 'from-purple-500 to-violet-600' },
              { name: 'Acid Spitter Drake', color: 'from-lime-500 to-green-600' },
            ].map((species, index) => (
              <motion.div
                key={species.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                viewport={{ once: true }}
                className={`bg-gradient-to-br ${species.color} rounded-lg p-6 text-white font-semibold text-center hover:scale-105 transition-transform`}
              >
                {species.name}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-purple-900/20 to-blue-900/20">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Begin Your Journey?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of dragon breeders managing their collections and building legendary clans
            </p>
            {user ? (
              <Link to="/servers">
                <Button size="lg" className="text-lg">
                  Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <Link to="/auth">
                <Button size="lg" className="text-lg">
                  Start Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}